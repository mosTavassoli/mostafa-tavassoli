---
title: "What does a Kafka consumer lose when it's killed mid-retry?"
date: "2026-12-04"
format: finding
tags: [kafka, distributed-systems, testing, java, quarkus]
series: "Kafka under failure"
project: streamjack
summary: "In a concurrent SmallRye delayed-retry run, one unfinished record never came back after restart."
outcome: reproduced
outcomeText: "Record lost on crash"
verdict: failure-found
limits: "Tested: Quarkus 4.0.1 · SmallRye 5.0.0 · Kafka 4.2.1 · one partition · one forced-kill schedule"
featured: true
shortName: "SmallRye retry"
system: "SmallRye Reactive Messaging 5.0.0"
caseFile:
  before: "3/4 processed (fail-slow lost)"
  after: "4/4 processed with the proposed fix (one duplicate)"
  reproduce: "mvn -pl loss-fuzzer verify"
failureLine: "One record vanished."
links:
  - { label: "streamjack", url: "https://github.com/mosTavassoli/streamjack" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/docs/loss-fuzzer.md" }
  - { label: "Issue #3655", url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3655" }
  - { label: "PR #3656", url: "https://github.com/smallrye/smallrye-reactive-messaging/pull/3656" }
  - { label: "Reproducer", url: "https://github.com/mosTavassoli/smallrye-delayed-retry-commit-repro/tree/a1faa995fd2bc09a3fcb9659b39df2812c6db7a1" }
---

After a forced kill, **one unfinished retry, `fail-slow`, never came back**. The retry group had already saved a restart position past it. It didn't finish or reach the dead-letter topic.

> **Pattern:** Non-blocking retry via a delayed retry topic, with a dead-letter topic for exhausted retries.
>
> **Guarantees / assumes:** Failed records move to a retry topic; exhausted retries go to the dead-letter topic (DLT). At-least-once delivery on restart assumes ordered commits: the retry group never commits past unfinished work on a partition.
>
> **Observed at the tested failure point:** Restart protection ended at the retry partition: the group saved 2 as its next offset while the retry at offset 0 was still running. After the kill, `fail-slow` didn't return and wasn't in the DLT.
>
> **Runnable test:** [`LossExperimentIT`][test].

## Question

Does a delayed retry survive a forced restart if a later retry on the same partition finishes first?

## Setup

I ran a packaged Quarkus consumer in a separate JVM against a real Kafka broker in Testcontainers. Both cases used the same handler logic, one partition per topic, the default throttled commit strategy on the source channel, and the same four inputs.

The two `fail-*` records fail once. `fail-fast` waits 500 ms before failing so it reaches the retry topic after `fail-slow`. On retry, `fail-fast` finishes immediately; `fail-slow` takes 10 seconds. The other two succeed on the source topic: `fast-ok` immediately and `slow-ok` after 10 seconds.

About four seconds after sending, the test reads both groups' committed offsets, forcibly kills the JVM, then starts another in the same groups. An offset is a record's position within a partition; the committed offset is the next position saved for the group.

## Sequence diagram: the concurrent run

### Before kill

![Kafka delivers four source records in order to JVM 1: fail-slow, fail-fast, fast-ok, and slow-ok. The unordered handler runs work concurrently. The two failures land on the retry partition at offsets 0 and 1. Fail-fast finishes at offset 1 while fail-slow is still running at offset 0. The retry group saves next offset 2 before the JVM is forcibly killed.](/diagrams/midretry-before-kill.svg "mermaid")

*The retry group's saved position is already beyond the unfinished retry at the kill.*

### After restart

![JVM 2 rejoins the same consumer groups. Kafka resumes the retry group from its saved next offset, 2. Fail-slow, at retry offset 0, is not redelivered and is not in the dead-letter topic.](/diagrams/midretry-after-restart.svg "mermaid")

## Key code

### Route failures to a separate topic

These are the [settings the fuzzer passes to the JVM][test] for `par`, with the shared `mp.messaging.incoming.par.` prefix omitted.

```properties
failure-strategy=delayed-retry-topic
delayed-retry-topic.topics=retry-in-flight-in_retry_1000
delayed-retry-topic.max-retries=1
dead-letter-queue.topic=retry-in-flight-in_dlq
```

The [retry implementation][retry-source] reads the `_1000` suffix as a 1,000 ms delay, not the handler's 10-second processing time. Forwarding to the retry topic lets the source group move on; the retry group saves its own position.

### Change only the processing order

In the [workload][workload], both entry points call `process`. Compare the two annotations:

```java
@Incoming("seq")
@Blocking
public CompletionStage<Void> sequential(
        Message<String> message) {
    return process(message);
}

@Incoming("par")
@Blocking(ordered = false)
public CompletionStage<Void> concurrent(
        Message<String> message) {
    return process(message);
}
```

The control handles one message at a time. The unordered variant lets `fail-fast` finish its retry while `fail-slow` is still running. `process` logs `done` before acknowledging, so a completion log isn't proof of a broker commit.

### Check the broker and the record separately

The [test][test] uses Kafka's admin client for each group, before the kill and after restart. Simplified for partition 0:

```java
var offsets = admin.listConsumerGroupOffsets(group)
    .partitionsToOffsetAndMetadata()
    .get(10, TimeUnit.SECONDS);
var commit = offsets.get(new TopicPartition(topic, 0));
return commit == null ? null : commit.offset();
```

`null` means no saved position; `2` means resuming after offsets 0 and 1. These offsets are specific to the topic and group queried.

After waiting for reassignment and for the restarted log to go quiet, the [test][test] reads the DLT separately. It checks each payload against both process logs and the DLT values:

```java
int done = count(before + after,
    "LOSS done " + payload + " ");
int startsAfter = count(after,
    "LOSS start " + payload + " ");
boolean dead = deadLetters.contains(payload);
String observed = done > 0 ? "processed"
    : dead ? "dead-lettered"
    : startsAfter > 0 ? "delivered again, not finished"
    : "LOST";
```

A retry that starts again but doesn't finish isn't counted as lost. Conversely, an empty DLT alone doesn't tell you whether the record finished or was skipped.

## Results

The [loss fuzzer results][results] count distinct inputs that finished across both processes. The patched column is one Windows run.

| Processing | SmallRye 5.0.0 | With PR #3656 |
|---|---|---|
| Sequential control | 4/4 completed | 4/4 completed |
| Unordered concurrent | 3/4 completed; `fail-slow` lost | 4/4 completed; `fail-fast` finished twice |

With the patch, the retry group hadn't saved an offset at the kill. Both retries came back. `fail-slow` completed, and `fail-fast`, already finished before the kill, completed again.

## Why it happens

**What I observed:** The source group had already committed past `fail-slow` after forwarding it. The retry group then saved offset 2 while `fail-slow` was still running at retry offset 0. Neither group went back for it on restart.

**The PR author's diagnosis:** ChiradeepDhar explains in [PR #3656][pr] that the retry stream runs concurrently and uses `KafkaLatestCommit` regardless of the source channel's commit strategy. A later acknowledgment can move the retry commit past earlier unfinished work. The patch registers retry records in poll order before their delays and uses a throttled commit handler. An unfinished record holds back its partition's commit without serializing the retry delays.

## What to do

- Check the retry group's committed offset, not just the source group's. Kill the process with a slow retry still running and check completion, redelivery, and the DLT separately.
- Run a sequential control against the same workload so you can see what changes when work overlaps.
- Make retry side effects safe to repeat. At-least-once delivery can replay a retry that finished before the kill.

## Limits

The fuzzer used Quarkus 4.0.1, SmallRye 5.0.0, Kafka 4.2.1, one partition per topic, and one forced-kill schedule. It doesn't tell us how often the window occurs or what happens on graceful shutdown. The PR comparisons were on Windows, not Linux.

## Evidence

I reported [issue #3655][issue]; it is open and awaiting maintainer review. [PR #3656][pr] is open and unmerged. I [offered to adapt a broker-backed commit-window test][offer]; that was an offer, not a submitted integration test.

In a [separate Windows comparison][verification] against real Kafka, the [standalone reproducer][repro] used a three-record workload. Its slow retry (`slow-A`, the counterpart to `fail-slow`) didn't return in the one upstream-main run (`800ca9896`); it was processed again after restart in all three runs with the proposed fix (`e21037659`). The DLT was empty in both comparisons. The [four-record fuzzer run with the PR][duplicate] is the one that recorded the duplicate.

## Run it yourself

Use Java 21, Maven, and Docker. From the [pinned streamjack checkout][streamjack], run the fuzzer:

```bash
mvn -pl loss-fuzzer \
  verify
```

```powershell
mvn -pl loss-fuzzer `
  verify
```

The test passes when it reproduces the reported loss. Read `report.md`, `report.json`, and both process logs under `loss-fuzzer/target/loss-fuzzer/`.

To compare the proposed fix, first [install the patched SmallRye module locally][patched-run] from the [tested PR revision][fix]. Then rerun the fuzzer with its version override:

```bash
mvn -pl loss-fuzzer verify \
  -Dsmallrye-reactive-messaging.version=999-SNAPSHOT
```

```powershell
mvn -pl loss-fuzzer verify `
  '-Dsmallrye-reactive-messaging.version=999-SNAPSHOT'
```

Expect the old loss assertion to fail. Check the generated report and logs for completion and duplicates.

[test]: https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/loss-fuzzer/src/test/java/io/github/mostavassoli/streamjack/lossfuzzer/LossExperimentIT.java
[workload]: https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/loss-fuzzer/src/main/java/io/github/mostavassoli/streamjack/lossfuzzer/Workload.java
[results]: https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/docs/loss-fuzzer.md
[patched-run]: https://github.com/mosTavassoli/streamjack/blob/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7/docs/loss-fuzzer.md#checking-a-proposed-fix
[streamjack]: https://github.com/mosTavassoli/streamjack/tree/c9f8d5101b1012bf3d20c9e300e42b35bf7f36b7
[repro]: https://github.com/mosTavassoli/smallrye-delayed-retry-commit-repro/blob/a1faa995fd2bc09a3fcb9659b39df2812c6db7a1/README.md
[retry-source]: https://github.com/smallrye/smallrye-reactive-messaging/blob/e21037659be4f818b6187588d60fbef3fafa1e9c/smallrye-reactive-messaging-kafka/src/main/java/io/smallrye/reactive/messaging/kafka/fault/KafkaDelayedRetryTopic.java
[fix]: https://github.com/smallrye/smallrye-reactive-messaging/commit/e21037659be4f818b6187588d60fbef3fafa1e9c
[issue]: https://github.com/smallrye/smallrye-reactive-messaging/issues/3655
[pr]: https://github.com/smallrye/smallrye-reactive-messaging/pull/3656
[offer]: https://github.com/smallrye/smallrye-reactive-messaging/issues/3655#issuecomment-7462218968
[verification]: https://github.com/smallrye/smallrye-reactive-messaging/pull/3656#issuecomment-7435375712
[duplicate]: https://github.com/smallrye/smallrye-reactive-messaging/pull/3656#issuecomment-7436458742
