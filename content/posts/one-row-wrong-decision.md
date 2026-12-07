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
shortName: "Stale decision"
system: "Kafka 4.2.1 + PostgreSQL 17"
failureLine: "One row. Wrong decision."
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/two-kafka-workers-made-different-decisions-my-test-saw-one-row-el" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/stale-decision.md" }
---

Yes. The stale decision could survive even though every tested case left exactly one row.

## Question

If two deliveries produce different decisions, does storing exactly one row tell you which decision survived?

## What I did

I forced the timing so that a slow worker lost its share-group lock and finished after the record went to a second worker, which decided differently. I compared the stored decision in both write orders.

## What I saw

Every tested case ended with one row. A write that inserts or overwrites the row (a last-write-wins upsert) kept the stale decision when the stale worker wrote last. Insert-if-absent kept the stale decision when that worker wrote first. Only the epoch-checked write, which checks that the worker still holds the latest database claim, preserved the second delivery's decision in both orders. The test also records each write: in both orders, the stale worker's write (epoch 1) updated no row and the newer write (epoch 2) updated one, so the stale worker was fenced out rather than merely losing the race. The stale worker's acknowledgement, sent after the other worker's, returned no error.

## What to do

- Check the decision stored in the row, not just the row count.
- Test both write orders.
- Use the database claim to block stale writes; don't rely on the acknowledgement to do it.

## Limits

Tested with Kafka 4.2.1, PostgreSQL 17, a plain Kafka client, a scripted model, and forced timing.

## Evidence

The results compare the stored decision across both write orders; the DEV article explains why a clean row count wasn't enough.
