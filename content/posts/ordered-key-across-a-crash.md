---
title: "Does SmallRye's ordered-by-key processing survive a crash?"
date: "2026-12-01"
format: finding
tags: [kafka, distributed-systems, testing, java, quarkus]
series: "Kafka under failure"
project: streamjack
summary: "The replacement received the unfinished record in every scheduled attempt, and the next record for the same key never started early."
outcome: not-reproduced
verdict: held
limits: "Tested: Quarkus 4.0.0.CR1 · SmallRye 5.0.0-RC2 · one partition · one crash point"
links:
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/ordered-key-crash-results.md" }
---

## Question

Can a later acknowledgement for another key move the committed offset past a record that was still in progress at the time of a crash?

## What I saw

With experimental `ordered=key` processing, one key's record was still in progress when a later record for another key was acknowledged. The committed offset stopped at the unfinished record. After a forced kill, the offset held and a replacement received that record. A second record for the same key never started early. I saw no problem in 40 of 40 scheduled attempts on Windows and Linux.

## What it means for your design

A later acknowledgement for a different key did not skip unfinished work in this test. Check both recovery after a crash and whether same-key work starts early; a final count alone would not demonstrate either property.

## Limits

Tested with Quarkus 4.0.0.CR1 and SmallRye 5.0.0-RC2, using one partition and one crash point.

## Evidence

The crash results confirm documented behavior under this schedule; they do not establish a new finding.
