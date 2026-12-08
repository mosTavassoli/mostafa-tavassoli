---
title: "Does Kafka replay a record after your database already committed?"
date: "2026-12-01"
format: finding
tags: [kafka, distributed-systems, testing, databases, java]
series: "Kafka under failure"
project: streamjack
summary: "Kafka redelivered the same record after a post-commit crash, but a unique key prevented a second database row."
outcome: reproduced
outcomeText: "One row after crash"
verdict: held
shortName: "PostgreSQL replay"
system: "PostgreSQL + Kafka"
limits: "Tested: two JVMs · PostgreSQL · Kafka · scripted model · named crash points"
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/how-i-proved-a-kafka-consumer-replayed-the-same-offset-after-a-postgresql-commit-5cgo" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/follow-up-crash-results.md" }
---

Yes. The replacement consumer received the same Kafka record after PostgreSQL had committed. The consumer tried the follow-up twice, but **PostgreSQL kept one row**.

> **Pattern:** Idempotent consumer (a unique key on the business table).
>
> **Guarantees / assumes:** At most one retained row per `(ticketId, messageId)` on redelivery. IDs must stay stable; the key and effect must be enforced in the same transaction. Here, the row is the entire effect.
>
> **Observed at the tested failure point:** The row stayed unique across the post-commit, pre-acknowledgement crash, but the handler attempted the follow-up again.
>
> **Runnable test:** [D3 in `CrashRecoveryIT`][test].

## Question

After a database commit but before acknowledgement, can killing the consumer cause both a replay and a duplicate row?

## Setup

Trace D3 ran on Windows with Kafka 4.2.1, PostgreSQL 17.11, and two Java 21 processes. A scripted model requested a simulated callback. The test used a dedicated topic with one partition and restarted the consumer in the same group.

The fixture paused JVM 1 after the insert transaction committed, before the consumer could acknowledge the record. The test read the row on a separate connection and checked the group's committed next offset, both at the pause and after the kill.

## Sequence diagram

### Before crash: original consumer

![Kafka delivers offset 0 to the consumer in JVM 1. The consumer inserts a follow-up row in PostgreSQL, which commits the transaction. JVM 1 is killed before acknowledging offset 0; the row remains and the group has no committed next offset.](/diagrams/replay-before-crash.svg "mermaid")

### After restart: replacement consumer

![Kafka delivers offset 0 again to the consumer in JVM 2 in the same group. The consumer attempts the same ticket ID and message ID in PostgreSQL. The existing unique key prevents a second row. The consumer acknowledges the replay, and the group's committed next offset becomes 1.](/diagrams/replay-after-restart.svg "mermaid")

*Two attempts, one retained row.*

## Key code

The [schema][schema] makes `(ticket_id, message_id)` the primary key. The [store's insert][store] uses that key to skip a second insert without overwriting the first:

```sql
INSERT INTO support_follow_up
  (ticket_id, message_id, customer_id, action_kind,
   source_sha256)
VALUES (?, ?, ?, ?, ?)
ON CONFLICT (ticket_id, message_id) DO NOTHING;
```

The store compares the existing row's customer, action kind, and original message digest. A match means `ALREADY_RECORDED`; different data under the same key goes to review.

On the [success path][consumer], the [follow-up service][service] calls the store inside `process`. The fixture pauses there after the new row commits:

```java
process(ticket, customerId(ticket, metadata), metadata,
        correlation, delivery);
publisher.completed(correlation);
return message.ack();
```

The connector's `throttled` strategy commits acknowledged progress separately. No committed offset alone does not prove `ack()` was never called; the test's pause before `ack()` proves that.

## Results

| D3 checkpoint | Rows | Next offset |
|---|---:|---:|
| Paused after commit | 1 | None |
| Killed, before restart | 1 | None |
| Replayed offset 0 | 1 | 1 |

Across both JVMs, D3 recorded two `createFollowUp` attempts, one processed completion, one triage record, no reviews, and no published reply. In D2, the kill came before the database commit: no row survived, so replay inserted it. The in-memory baseline B1 recorded another follow-up call after restart.

## Why it happens

The database commit does not advance the group offset. With no committed position and the consumer configured to start at the earliest available record, JVM 2 received offset 0 again.

## What to do

- Use a stable business key enforced by the database. Check that the existing row matches the request before treating it as a duplicate.
- Test both sides of the database commit. Count handler attempts and retained rows separately, and inspect the group's committed next offset.
- If the effect moves to an external API, require idempotency at that API. The database key alone cannot prevent a repeated remote call.

## Limits

This was a forced JVM kill, not a database or broker failure. The scripted model made the same decision on replay. D3 did not test a crash after acknowledgement but before the Kafka offset commit, or any real callback.

## Evidence

See the [D3 results][results], the [raw trace][trace], and the pinned [`CrashRecoveryIT` test][test]. The [DEV walkthrough][dev] covers the same replay.

Use Java 21, Maven, and Docker in a local checkout of the [recorded D3 test revision][revision]. These commands run the crash cases:

```bash
mvn -pl crash-fixture -am verify \
  -Dtest=none \
  -Dsurefire.failIfNoSpecifiedTests=false \
  -Dit.test=CrashRecoveryIT \
  -Dfailsafe.failIfNoSpecifiedTests=false
```

```powershell
mvn -pl crash-fixture -am verify `
  '-Dtest=none' `
  '-Dsurefire.failIfNoSpecifiedTests=false' `
  '-Dit.test=CrashRecoveryIT' `
  '-Dfailsafe.failIfNoSpecifiedTests=false'
```

Check `crash-fixture/target/crash-trace/d3.json` for the two deliveries, retained row, and committed next offset.

[schema]: https://github.com/mosTavassoli/streamjack/blob/664a8216a4b61ddfc37f598c78cf77fc2afd455c/sample-agent/src/main/resources/db/follow-up-schema.sql
[store]: https://github.com/mosTavassoli/streamjack/blob/664a8216a4b61ddfc37f598c78cf77fc2afd455c/sample-agent/src/main/java/io/github/mostavassoli/streamjack/sample/action/PostgresFollowUpStore.java#L22-L26
[consumer]: https://github.com/mosTavassoli/streamjack/blob/664a8216a4b61ddfc37f598c78cf77fc2afd455c/sample-agent/src/main/java/io/github/mostavassoli/streamjack/sample/messaging/TicketConsumer.java#L117-L124
[service]: https://github.com/mosTavassoli/streamjack/blob/664a8216a4b61ddfc37f598c78cf77fc2afd455c/sample-agent/src/main/java/io/github/mostavassoli/streamjack/sample/action/FollowUpService.java#L145-L158
[test]: https://github.com/mosTavassoli/streamjack/blob/664a8216a4b61ddfc37f598c78cf77fc2afd455c/crash-fixture/src/test/java/io/github/mostavassoli/streamjack/crash/CrashRecoveryIT.java#L84-L104
[revision]: https://github.com/mosTavassoli/streamjack/tree/664a8216a4b61ddfc37f598c78cf77fc2afd455c
[results]: https://github.com/mosTavassoli/streamjack/blob/main/docs/follow-up-crash-results.md#crash-traces
[trace]: https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/docs/results/follow-up-crash/d3.json
[dev]: https://dev.to/mostavassoli/how-i-proved-a-kafka-consumer-replayed-the-same-offset-after-a-postgresql-commit-5cgo
