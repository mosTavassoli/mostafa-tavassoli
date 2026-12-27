---
title: "Can a 'no duplicates' check pass while the stored decision is wrong?"
date: "2026-12-02"
format: finding
tags: [kafka, distributed-systems, testing, databases, ai-systems, java]
series: "Kafka under failure"
project: streamjack
summary: "Every tested case left one row, but only an epoch-checked write preserved the newer decision in both write orders."
outcome: reproduced
outcomeText: "One row can keep the wrong decision"
verdict: failure-found
limits: "Tested: Kafka 4.2.1 · PostgreSQL 17 · plain Kafka client · scripted model · forced timing"
featured: true
shortName: "Kafka + PostgreSQL"
system: "Kafka 4.2.1 + PostgreSQL 17"
failureLine: "One row. Wrong decision."
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/two-kafka-workers-made-different-decisions-my-test-saw-one-row-el" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/stale-decision.md" }
---

Yes. All six cases left exactly one refund row. In two of them, that row said `APPROVE` even though the second worker had decided `REVIEW`. That's the wrong result **if the newer delivery is supposed to decide**.

> **Pattern:** Fencing token (a database epoch checked on every write).
>
> **Guarantees / assumes:** A write from an older claim can't replace one from a newer claim. Each delivery claims the next epoch when it receives the record, and saves its decision only while that epoch is still the latest. All writers must go through the fenced update in the same database. Epochs follow claim order, not Kafka delivery order.
>
> **Observed at the tested failure point:** The newer decision survived in both write orders. The stale write (epoch 1) updated 0 rows. Upsert and insert-if-absent each kept the stale decision in one of the two orders.
>
> **Runnable test:** [`StaleDecisionIT`](https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/streamjack-kafka/src/test/java/io/github/mostavassoli/streamjack/kafka/StaleDecisionIT.java).

## Question

If two deliveries produce different decisions for the same ticket, does storing exactly one row tell you which decision survived?

An earlier crash-and-redelivery test checked for one row per customer message, but its scripted model made the same decision on every attempt. That can catch duplicate rows, not a stale decision replacing the newer one. A reader asked what happens if the original worker finishes after its lock expires and another worker has already taken over. This time I made the two answers disagree.

## What I did

I sent one refund ticket to a topic with one partition. Two workers joined the same Kafka share group, with a three-second record lock. I'll call the worker that got the ticket first **A** and the one that got the redelivery **B**.

1. A decided `APPROVE`. The test blocked its consumer thread before it could save `APPROVE`, standing in for a slow model call. Its record lock expired while it waited.
2. Kafka delivered the same partition and offset to B with delivery count 2. B decided `REVIEW`. The answers were scripted by delivery attempt; no model was called.
3. Once both workers had decided, the test let one try to save its decision and waited for that attempt to finish before releasing the other. In the **stale-writes-first** order, A attempted its write before B; in **stale-writes-last**, B went first. In the epoch-checked cases, both workers had already claimed their database epochs before either tried to save a decision.

![Timeline: Kafka delivers one refund ticket to worker A, which claims epoch 1 in the epoch-checked strategy and decides APPROVE. A waits to save APPROVE. Its share-group record lock expires while it waits. Kafka redelivers the same record to worker B, which claims epoch 2 in that strategy and decides REVIEW. Both then attempt to write: A before B in the stale-first order, B before A in the stale-last order. All six cases leave one row. Stale first: upsert stores REVIEW, insert-if-absent stores APPROVE, and epoch-checked stores REVIEW. Stale last: upsert stores APPROVE, insert-if-absent stores REVIEW, and epoch-checked stores REVIEW. In both epoch-checked orders, epoch 1 updates zero rows and epoch 2 updates one.](/diagrams/stale-decision-timeline.svg)

The three strategies below use simplified SQL from the test. Each uses `ticket_id` as the primary key. Only the third strategy records a database claim.

### Last-write-wins upsert

Insert a decision if the ticket has no row yet; otherwise replace the decision already there. The primary key prevents a second row, not a second write to the same row.

```sql
INSERT INTO refund_decisions (ticket_id, decision)
VALUES (?, ?)
ON CONFLICT (ticket_id) DO UPDATE
SET decision = EXCLUDED.decision;
```

### Insert if absent

Leave an existing decision alone. The result is whichever decision was committed first, not necessarily the one from the first or the latest delivery.

```sql
INSERT INTO refund_decisions (ticket_id, decision)
VALUES (?, ?)
ON CONFLICT (ticket_id) DO NOTHING;
```

### Epoch-checked write

On receipt, claim a version number for the ticket in PostgreSQL. The first claim creates the row at epoch 1 without setting a decision; the next claim increments the epoch. When saving a decision, update the row only if it still has the epoch returned to that worker. That condition is the *fence*: a write with an older claim doesn't match the row.

```sql
-- On receipt: claim the next epoch.
INSERT INTO refund_decisions (ticket_id, owner_epoch)
VALUES (?, 1)
ON CONFLICT (ticket_id) DO UPDATE
SET owner_epoch = refund_decisions.owner_epoch + 1
RETURNING owner_epoch;

-- On save: use the epoch returned by the claim.
UPDATE refund_decisions SET decision = ?
WHERE ticket_id = ? AND owner_epoch = ?;
```

This Java excerpt is simplified from the [full integration test](https://github.com/mosTavassoli/streamjack/blob/7de4e99094b6f7b0f7b2cfdcbb3ff760d4dd4173/streamjack-kafka/src/test/java/io/github/mostavassoli/streamjack/kafka/StaleDecisionIT.java). `claim(...)` runs the first SQL statement above and returns the epoch assigned to this delivery.

```java
// On receipt:
String ticket = record.key();
long epoch = claim(Store.FENCED, table, ticket);

// Later, once the decision is ready:
String sql = "UPDATE " + table + " SET decision = ?"
        + " WHERE ticket_id = ? AND owner_epoch = ?";
try (Connection db = connection();
     PreparedStatement statement =
             db.prepareStatement(sql)) {
    statement.setString(1, decision);
    statement.setString(2, ticket);
    statement.setLong(3, epoch);
    int rows = statement.executeUpdate();
    // 1: applied; 0: stale write rejected.
    boolean applied = rows == 1;
}
```

## What I saw

Every case passed the same “no duplicates” check: exactly one row for the ticket. Here is what that row actually stored:

| Write strategy | Stale writes first (A → B) | Stale writes last (B → A) |
| --- | --- | --- |
| Last-write-wins upsert | `REVIEW` | **`APPROVE` (stale)** |
| Insert if absent | **`APPROVE` (stale)** | `REVIEW` |
| Epoch-checked write | `REVIEW` | `REVIEW` |

With upsert and B writing first, the row held `REVIEW` until A overwrote it with `APPROVE`. With insert-if-absent and A writing first, B couldn't replace `APPROVE`. The row-count assertion missed both failures to keep the newer decision.

The epoch result shows more than who won. **In both orders, A's update at epoch 1 affected 0 rows and B's update at epoch 2 affected 1.** Even when A tried to save first, B had already claimed epoch 2. A's decision never went into the row in either epoch-checked case; it wasn't saved and then overwritten.

The test also checked the delivery history: it saw exactly two deliveries of the same partition and offset, on different workers, with delivery counts 1 and 2. It saw no further delivery during the four-second observation window after the acknowledgements.

### Why the acknowledgement didn't help

After both database write attempts finished, B acknowledged with `ACCEPT`, then A did the same. A's late `commitSync()` returned no partition error in the reported run. The test recorded that result but did not assert it. No error from Kafka was not proof that A still held the lock or that its PostgreSQL write took effect: in the epoch-checked cases, A's write had already affected zero rows.

## What to do

**Choose the rule before choosing the SQL.** If the newer delivery is supposed to decide, `APPROVE` is wrong in the two highlighted cases. If the first committed decision is final, insert-if-absent implements that rule, and `APPROVE` is the intended result when A commits first. An unconditional upsert keeps whichever decision is written last.

**Enforce the rule where the decision is stored.** If the newer claim should win, check it in the database update itself. Keep deduplication keyed by the business ID, but don't treat it as a decision rule. Kafka's delivery count helped verify redelivery in this test; the database epoch was what the update checked.

**Test the decision and the writes, not just the count.** Make the two attempts disagree, force both write orders, and assert the stored decision. Where you expect a stale write to be blocked, check whether that specific write changed a row. If both attempts produce the same answer, the final value can't tell you whether the stale one overwrote the newer one.

## Limits

- **Forced timing, one record, one partition.** The test shows what happens in the two controlled orders, not how often either happens in production. It did not test how a stale acknowledgement behaves when earlier records are still unacknowledged.
- **Scripted decisions and a plain Kafka client.** The test used Kafka 4.2.1 and PostgreSQL 17.11 in Testcontainers. It did not measure how often a real model changes its answer on redelivery or test any consumer framework.
- **The epoch tracks the order of database claims, not Kafka deliveries.** Here A claimed before it paused. If A instead paused *before* claiming and claimed after B, A would get the higher epoch. Claiming as soon as the worker receives the record narrows that window; it doesn't close it.
- **The fence covers this row.** It does not stop a stale worker from sending an email or calling a payment API. A separate epoch check before an external call still leaves a gap. The receiving system needs to enforce its own fencing or idempotency rule.

## Evidence

The [integration test](https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/streamjack-kafka/src/test/java/io/github/mostavassoli/streamjack/kafka/StaleDecisionIT.java) asserts the stored decision and prints a `DECISION RESULT` line for each case, including deliveries, epochs, whether each write applied, and acknowledgement results. The [results write-up](https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/docs/stale-decision.md) records the late acknowledgement and the limits of that observation.

To run just this integration test from the Streamjack checkout, use Java 21, Maven, and Docker:

```bash
mvn -pl streamjack-kafka -am verify \
  -Dtest=none \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dit.test=StaleDecisionIT \
  -Dfailsafe.failIfNoSpecifiedTests=false
```

```powershell
mvn -pl streamjack-kafka -am verify `
  '-Dtest=none' `
  '-Dsurefire.failIfNoSpecifiedTests=false' `
  '-Dit.test=StaleDecisionIT' `
  '-Dfailsafe.failIfNoSpecifiedTests=false'
```
