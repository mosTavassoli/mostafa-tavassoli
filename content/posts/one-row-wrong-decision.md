---
title: "Can a 'no duplicates' check pass while the stored decision is wrong?"
date: "2026-12-02"
format: finding
tags: [kafka, distributed-systems, testing, databases, ai-systems, java]
series: "Kafka under failure"
project: streamjack
summary: "Every tested case left one row, but only an epoch-checked write preserved the newer decision in both write orders."
outcome: reproduced
verdict: failure-found
limits: "Tested: Kafka 4.2.1 · PostgreSQL 17 · plain Kafka client · scripted model · forced timing"
featured: true
failureLine: "One row. Wrong decision."
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/two-kafka-workers-made-different-decisions-my-test-saw-one-row-el" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/stale-decision.md" }
---

## Question

If two deliveries produce different decisions, does storing exactly one row tell you which decision survived?

## What I saw

A slow worker lost its share-group lock. The record went to a second worker, which decided differently. The first worker finished anyway. Every tested case ended with one row. A last-write-wins upsert kept the stale decision when the stale worker wrote last. Insert-if-absent kept the stale decision when that worker wrote first. Only the epoch-checked write preserved the second delivery's decision in both write orders; that delivery held the newer database claim.

## What it means for your design

Check the decision stored in the row, not just the row count. The stale worker's acknowledgement, sent after the other worker's, returned no error. In these tests the database claim provided the fence, not the acknowledgement.

## Limits

Tested with Kafka 4.2.1, PostgreSQL 17, a plain Kafka client, a scripted model, and forced timing.

## Evidence

The results compare the stored decision across both write orders; the DEV article explains why a clean row count wasn't enough.
