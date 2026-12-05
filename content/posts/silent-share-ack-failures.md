---
title: "Does your Kafka share consumer tell you when an acknowledgement fails?"
date: "2026-12-01"
format: finding
tags: [kafka, distributed-systems, testing, java, spring]
series: "Kafka under failure"
summary: "Spring Kafka's default synchronous share-container path logged nothing when a commit returned a per-partition failure."
outcome: reproduced
verdict: failure-found
limits: "Tested: Spring Kafka 4.2.0 · Kafka 4.4.0 · one record · 3 s lock · 5 s listener"
links:
  - { label: "Issue #5012", url: "https://github.com/spring-projects/spring-kafka/issues/5012" }
  - { label: "PR #5017", url: "https://github.com/spring-projects/spring-kafka/pull/5017" }
  - { label: "Reproducer", url: "https://github.com/mosTavassoli/spring-kafka-share-silent-ack-repro" }
---

## Question

Can the default synchronous commit path miss a failed share-consumer acknowledgement even when Kafka reports it?

## What I saw

In the Spring for Apache Kafka 4.2.0 share container, `commitSync` returned failures by partition instead of throwing an exception. With the default synchronous commit behavior, nothing was logged. Asynchronous commits did log those failures, and a configured callback received them.

## What it means for your design

An exception isn't the only way a commit can report failure. Test whether the commit path you actually use surfaces a per-partition failure, and make sure you're looking at the logs or callback that receives it.

## Limits

Tested with Spring Kafka 4.2.0 and Kafka 4.4.0, using one record, a three-second lock, and a five-second listener.

## Evidence

I reported issue #5012. karanratra proposed PR #5017, which is not merged. I verified on a real broker that the proposed fix logs an error per failed partition on the default synchronous path. The callback case was unchanged, with no double logging.
