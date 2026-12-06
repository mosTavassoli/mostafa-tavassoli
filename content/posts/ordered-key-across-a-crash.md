---
title: "Does SmallRye's ordered-by-key processing survive a crash?"
date: "2026-12-01"
format: finding
tags: [kafka, distributed-systems, testing, java, quarkus]
series: "Kafka under failure"
project: streamjack
summary: "The replacement received the unfinished record in every scheduled attempt, and the next record for the same key never started early."
outcome: not-reproduced
outcomeText: "Key order kept after crash"
verdict: held
shortName: "Ordered key"
system: "SmallRye 5.0.0-RC2 ordered=key"
limits: "Tested: Quarkus 4.0.0.CR1 · SmallRye 5.0.0-RC2 · one partition · one crash point"
platforms: ["Windows", "Linux"]
links:
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/ordered-key-crash-results.md" }
---

Yes, in all 40 scheduled attempts: a replacement received the unfinished record, and a second record for the same key never started early.

## Question

Can a later acknowledgement for another key move the committed offset past a record that was still in progress at the time of a crash?

## What I did

With experimental `ordered=key` processing, I forced a kill while one key's record was still in progress and a later record for another key had been acknowledged.

## What I saw

The committed offset, the saved restart position, stopped at the unfinished record. After the kill, the offset held and a replacement received that record. A second record for the same key never started early. I saw no problem in 40 of 40 scheduled attempts on Windows and Linux.

## What to do

- Check that the replacement gets the unfinished record even after a later acknowledgement for a different key.
- Check whether same-key work starts early; don't rely on a final count to check either property.

## Limits

Tested with Quarkus 4.0.0.CR1 and SmallRye 5.0.0-RC2, using one partition and one crash point.

## Evidence

The crash results confirm documented behavior under this schedule; they do not establish a new finding.
