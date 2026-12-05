---
title: "What happens when a 40-second LLM call outlives Kafka's 30-second lock?"
date: "2026-11-25"
format: finding
tags: [kafka, distributed-systems, testing, ai-systems, java]
series: "Kafka under failure"
project: streamjack
summary: "A blocked consumer thread let one record reach its five-delivery limit even though deduplication prevented repeated side effects."
outcome: reproduced
verdict: failure-found
limits: "Tested: plain Kafka client and SmallRye share groups · slow scripted handler"
featured: true
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/what-happens-when-a-40-second-llm-call-outlives-kafkas-30-second-lock-2ain" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/share-group-redelivery.md" }
  - { label: "Issue #3636", url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3636" }
  - { label: "Reproducer", url: "https://github.com/mosTavassoli/smallrye-share-group-renewal-repro" }
---

## Question

Does deduplicating side effects also prevent repeated work when a Kafka share-group record lock expires?

## What I saw

With a plain Kafka client, the consumer thread blocked past the record lock. One record was delivered five times, reaching the delivery limit. Deduplication reduced five simulated side effects to one, but the handler still did the work five times. A longer lock or renewal from a free consumer thread gave one delivery. In the SmallRye configurations I tested, renewal did not keep the lock, and a later record never reached the handler.

## What it means for your design

Make side effects idempotent and size the lock for worst-case processing time. Test renewal with the consumer configuration you actually use. Alert on a delivery count above one: a deduplicated write won't tell you that the work ran again.

## Limits

Tested with a plain Kafka client and SmallRye share groups using a slow scripted handler.

## Evidence

The results document the delivery tests. A SmallRye maintainer confirmed issue #3636 as a bug; a fix has not yet been released.
