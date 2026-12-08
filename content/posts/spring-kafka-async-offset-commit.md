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

Without a restart, my failed Kafka record was retried and sent to the dead-letter topic. When I restarted the app cleanly between failure and retry, neither happened.

If your listener returns a `CompletableFuture` for a slow HTTP or LLM call, a restart test can tell you whether a failed call gets another attempt.

I reported it as [Spring for Apache Kafka #5027](https://github.com/spring-projects/spring-kafka/issues/5027). A proposed fix is open, not merged.

![Timeline of the async listener test: offset 0 fails; the broker already shows committed offset 1 before offset 0 is retried or recovered; the Spring context is closed normally in that gap; a new context in the same group resumes past offset 0 and consumes a sentinel; the group skips offset 0, which is never retried and never reaches the dead-letter topic. Async skipped 9/9 and blocking recovered 9/9 on Windows. Without the close, offset 0 is retried and dead-lettered.](/diagrams/spring-kafka-async-commit.svg)

## What I tested

I used one partition on a real Kafka broker in Testcontainers. Offset 0 always failed; offset 1 succeeded after three seconds. The `@KafkaListener` returned a `CompletableFuture`, and the `DefaultErrorHandler` used its default seek-based retry path.

I closed the Spring context normally after the failure but before recovery. The broker already showed a committed offset of 1, before the failed record had been retried or recovered. A seek can rewind the running consumer, but the restarted consumer used the same group's committed position. It consumed a sentinel record, not offset 0. Without the close, offset 0 was retried and dead-lettered.

## What I saw

| Spring Kafka | Async listener | Blocking control, closed mid-retry |
|---|---|---|
| 4.1.3 | Skipped in 3/3 | Redelivered and dead-lettered once in 3/3 |
| 4.2.0 | Skipped in 3/3 | Redelivered and dead-lettered once in 3/3 |
| 4.2.0 with `awaitAsyncResultsOnStop` | Skipped in 3/3 | Redelivered and dead-lettered once in 3/3 |

No skipped record reached the dead-letter topic.

## What to do

Today I'd use the blocking listener as a control in a shutdown test. It behaved as expected here; `awaitAsyncResultsOnStop` did not prevent the async skip in this reproducer.

hankyu0301 proposed [PR #5028](https://github.com/spring-projects/spring-kafka/pull/5028). I [verified it](https://github.com/spring-projects/spring-kafka/pull/5028#issuecomment-7484486759) on a real broker on Windows: the base skipped offset 0 in 3/3 async trials. The PR dead-lettered it exactly once in 6/6: four after restart and two before. As hankyu0301 noted in the PR, retries can redeliver later records on the same partition. My traces showed repeated listener starts; I suggested documenting that for listeners with side effects.

## Limits

The reproducer ran on Windows 11 and Linux CI. My PR comparison was on Windows only. This was a chosen close point, not a measure of how often normal shutdowns hit the window. I didn't test process kills, transactions, or other retry configurations.

When you test a restart, do you check what happened to the failed record, as well as whether the next one ran?
