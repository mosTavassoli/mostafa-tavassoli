---
title: "Spring Kafka skipped a failed record after a clean restart"
date: "2026-12-08"
format: finding
tags: [kafka, spring, java, testing, distributed-systems]
series: "Kafka under failure"
project: streamjack
summary: "At the chosen shutdown point, the async listener skipped the failed record after restart while the blocking control sent it to the dead-letter topic."
outcome: reproduced
outcomeText: "Async skipped the record in 9/9 trials"
verdict: failure-found
limits: "Spring Kafka 4.1.3 and 4.2.0 · one partition · chosen normal close point · Windows 11 and Linux CI for the reproducer"
featured: true
shortName: "Async offset commit"
system: "Spring for Apache Kafka"
failureLine: "Offset committed before retry or recovery."
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/spring-kafka-skipped-a-failed-record-after-a-clean-restart-225n" }
  - { label: "Issue #5027", url: "https://github.com/spring-projects/spring-kafka/issues/5027" }
  - { label: "Reproducer", url: "https://github.com/mosTavassoli/spring-kafka-async-commit-repro" }
  - { label: "PR #5028", url: "https://github.com/spring-projects/spring-kafka/pull/5028" }
  - { label: "Verification", url: "https://github.com/spring-projects/spring-kafka/pull/5028#issuecomment-7484486759" }
---

Without a restart, my failed Kafka record was retried and sent to a dead-letter topic (DLT), where records that exhaust their retries can be inspected. When I stopped the app cleanly between failure and retry, **the restarted listener skipped the failed record, and the record never reached the DLT**.

> **Pattern:** At-least-once commit ordering: advance a partition's committed offset only after every record it would pass has succeeded or been recovered.
>
> **Guarantees / assumes:** On restart, the group normally resumes each partition at its committed offset. A retained failed record remains eligible for redelivery if that offset is at or before the record's offset.
>
> **Observed at the tested failure point:** With the async listener, the group had committed past the failed record before its retry, so a clean restart skipped it in 9/9 Windows trials. The blocking listener, stopped mid-retry, recovered it in 9/9.
>
> **Runnable test:** [`RestartWindowTest`](https://github.com/mosTavassoli/spring-kafka-async-commit-repro/blob/f73f3e03aeea0da79b2c644c2b859cdde98419a5/src/test/java/repro/RestartWindowTest.java).

## Question

If a Spring Kafka listener returns a `CompletableFuture` for work that finishes later, such as a slow HTTP or model call, what happens when the app shuts down after the future fails but before the record is retried or recovered?

I reported the result as [Spring for Apache Kafka #5027](https://github.com/spring-projects/spring-kafka/issues/5027). A proposed fix is open, not merged.

## What I tested

I used Java 21 and a real Kafka 4.2.1 broker in Testcontainers. Each round got a fresh consumer group and a fresh topic with one partition. An offset is a record's position within that partition. The group's committed offset is the next position the group has saved to resume from.

1. I sent `fail-fast` at offset 0 and `slow-ok` at offset 1. In the async listener, offset 0 always failed after 250 milliseconds; offset 1 succeeded after three seconds.
2. After the first async failure, the test polled the broker for up to one second for committed offset 1. It then closed the context normally. On the affected releases, the commit was already 1 and offset 0 had not been retried or recovered. For the blocking control, which waits for the work in the listener itself, I closed the context while the retry was in progress.
3. I sent a sentinel, a marker record used to show that processing had resumed. A new context joined the same group. The test waited for the sentinel, then for recovery of offset 0 or five seconds without listener activity. Finally, it checked the DLT.

![Timeline: offset 0 fails; before retry or recovery, the broker shows committed offset 1. The Spring context closes normally in that gap. A new context in the same group resumes past offset 0 and consumes a sentinel. Offset 0 is neither retried nor dead-lettered. In the Windows trials, async skipped 9 of 9 and blocking recovered 9 of 9. Without the close, async retried and dead-lettered offset 0.](/diagrams/spring-kafka-async-commit.svg)

## What the test checks

These are simplified excerpts from the [full integration test at `f73f3e0`](https://github.com/mosTavassoli/spring-kafka-async-commit-repro/blob/f73f3e03aeea0da79b2c644c2b859cdde98419a5/src/test/java/repro/RestartWindowTest.java), with setup and tracing omitted.

### Returning isn't the same as finishing

Look at the order: the listener schedules the work and returns its future. The scheduled work, not the listener's return, determines whether that future succeeds or fails.

```java
@KafkaListener(
    topics = "${probe.topic}", groupId = "${probe.group}")
public CompletableFuture<Void> receive(
        ConsumerRecord<String, String> record) {
    var result = new CompletableFuture<Void>();
    String value = record.value();
    workers.schedule(() -> {
        if (value.startsWith("fail-")) {
            var failure = new IllegalStateException(
                "synthetic failure");
            result.completeExceptionally(failure);
        } else {
            result.complete(null);
        }
    }, delay(value, true), TimeUnit.MILLISECONDS);
    return result;
}
```

This is a failed async result, not an exception thrown before the method returns. Spring Kafka enables async acknowledgments for this listener type; the test does not acknowledge the record itself.

### Retry first, then recover to the DLT

The test disables Kafka consumer auto-commit and installs the error handler on the listener container. There is no listener-level error handler or transaction. Look for `FixedBackOff(0, 2)`: it allows two retries with no configured delay before the recoverer sends the record to the DLT.

```java
var recoverer = new DeadLetterPublishingRecoverer(
    template,
    (record, error) -> new TopicPartition(dlt, 0));
recoverer.setFailIfSendResultIsError(true);
factory.setCommonErrorHandler(new DefaultErrorHandler(
    recoverer, new FixedBackOff(0, 2)));
```

The test leaves `seekAfterError` at its default, so retries use a seek: they move the running consumer's read position back. That gives the listener another attempt in the running app. It does not by itself change the position saved for the group.

### Read the commit and check the destination

The test uses Kafka's admin client (`Admin`) to ask the broker for the group's offset on the source partition. It does not infer a commit from a listener log. It uses this helper before close, after close, and after the second context closes.

```java
var offsets = admin.listConsumerGroupOffsets(group)
    .partitionsToOffsetAndMetadata()
    .get(10, TimeUnit.SECONDS);
var commit = offsets.get(source);
Long position = commit == null ? null : commit.offset();
```

Before close, `1` means the group has already saved a position past offset 0. A missing commit is reported separately, not treated as offset 0.

At the end, a separate consumer reads the DLT from the beginning to its end offset. The test counts the failed record by its synthetic value, `fail-fast`.

```java
List<String> dead = readAll(bootstrap, dlt);
long failedInDlt = dead.stream()
    .filter("fail-fast"::equals)
    .count();
if (failedInDlt != 1) {
    failures.add(verdict);
}
```

The expected result is exactly one copy in the DLT. The trace also counts deliveries after restart, so it can distinguish a skip (no redelivery and no DLT entry) from a redelivery that still didn't reach the DLT. Seeing the sentinel alone would not tell those outcomes apart.

## What I saw

Windows trials. “Recovered” means offset 0 was redelivered after restart and reached the DLT exactly once. The blocking listener was stopped mid-retry.

| Spring Kafka | Async | Blocking |
|---|---|---|
| 4.1.3 | Skipped 3/3 | Recovered 3/3 |
| 4.2.0 | Skipped 3/3 | Recovered 3/3 |
| 4.2.0 + await | Skipped 3/3 | Recovered 3/3 |

`+ await` enables `awaitAsyncResultsOnStop` with a 10-second shutdown timeout.

That's 9/9 async skips and 9/9 blocking recoveries across the Windows runs. No skipped record reached the DLT. The [Linux CI run](https://github.com/mosTavassoli/spring-kafka-async-commit-repro/actions/runs/47781338146) checked for the same pattern across all three setups. Without the close, the async listener retried offset 0 and sent it to the DLT.

## Why it happens

In my test, the broker showed committed offset 1 before the context closed and before offset 0 was retried or recovered. A seek back to offset 0 can make the running consumer read it again, but the new consumer in the same group resumed from the group's saved position. By then that position was already past offset 0. The sentinel showed that the restart worked; it didn't show that the failed record had been handled.

In [PR #5028](https://github.com/spring-projects/spring-kafka/pull/5028), hankyu0301 explains how the commit can get ahead: acknowledgment of a failed async delivery can advance the group offset before the error handler retries or recovers it. The proposal hands the failure to the container while the delivery is still current. When the handler seeks back for a retry, the proposal discards acknowledgments for the failed record and later records on that partition, so the commit can advance after successful handling instead.

I [verified the proposed change](https://github.com/spring-projects/spring-kafka/pull/5028#issuecomment-7484486759) on a real broker on Windows. The base skipped offset 0 in 3/3 async trials. With the PR, offset 0 reached the DLT exactly once in 6/6 trials: four after restart and two before. The two early recoveries aren't evidence of redelivery after restart. These runs check the observable behavior, not the internal order of every acknowledgment.

The PR author also notes that retrying one record can redeliver later records on the same partition. My traces showed repeated listener starts for later records, not repeated external side effects. I suggested documenting that distinction for listeners that do have side effects.

## What to do

Use a blocking listener as a control in a shutdown test. It recovered the record here. Turning on `awaitAsyncResultsOnStop` did not prevent the async skip in this reproducer, and the PR comparison is not a result for a released fix.

Check the group's commit before shutdown, then check the failed record's delivery trace and the DLT independently of the sentinel. If the listener does work outside Kafka, also test what happens when a later record is delivered again.

## Run it yourself

From the [reproducer checkout at `f73f3e0`](https://github.com/mosTavassoli/spring-kafka-async-commit-repro/tree/f73f3e03aeea0da79b2c644c2b859cdde98419a5), use Java 21, Maven, and Docker. Run all three commands to check the table's configurations: 4.2.0 (the default), 4.1.3, and 4.2.0 with `awaitAsyncResultsOnStop` enabled.

```bash
mvn -Dtest=RestartWindowTest \
  test
mvn -Dtest=RestartWindowTest \
  -Dspring-kafka.version=4.1.3 \
  test
mvn -Dtest=RestartWindowTest \
  -Dprobe.await=true \
  test
```

```powershell
mvn '-Dtest=RestartWindowTest' `
  test
mvn '-Dtest=RestartWindowTest' `
  '-Dspring-kafka.version=4.1.3' `
  test
mvn '-Dtest=RestartWindowTest' `
  '-Dprobe.await=true' `
  test
```

Expect Maven to fail when the bug reproduces: the assertion requires exactly one DLT copy. Look for `ROUND` lines with the before-close commit, the post-restart delivery count, and the DLT count. The phase-labeled `TRACE` shows where the listener stopped and resumed. Linux CI checks for the reported skip and blocking recovery explicitly, so a green workflow means it reproduced the behavior, not that the bug was fixed.

## Limits

The reproducer ran on Windows 11 and Linux CI. My PR comparison was on Windows only. The test used one partition and a chosen close point, so these results don't estimate how often normal shutdowns hit the window. I didn't test process kills, transactions, or other retry configurations.

## Evidence

The [pinned reproducer README](https://github.com/mosTavassoli/spring-kafka-async-commit-repro/blob/f73f3e03aeea0da79b2c644c2b859cdde98419a5/README.md) records the setup and Windows outcomes. [Issue #5027](https://github.com/spring-projects/spring-kafka/issues/5027) has the per-configuration offset and delivery counts. [PR #5028](https://github.com/spring-projects/spring-kafka/pull/5028) describes the proposed change; the [verification comment](https://github.com/spring-projects/spring-kafka/pull/5028#issuecomment-7484486759) records the compared revisions and what happened before and after restart.

When you test a restart, do you check what happened to the failed record, as well as whether the next one ran?
