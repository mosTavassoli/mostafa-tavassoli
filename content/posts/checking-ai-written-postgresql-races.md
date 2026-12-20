---
title: "We tried to catch AI writing race bugs. Here's what did break."
date: "2026-12-20"
format: finding
project: pgrace
summary: "A JVM-local lock let rooms double-book, and a database constraint kept the rows safe but leaked deadlocks; neither failure was observed in the runnable AI answers."
tags: [postgresql, java, testing, ai-systems]
outcome: not-reproduced
outcomeText: "No violation in 28 runnable answers"
verdict: held
limits: "Tested: two tasks, 28 runnable answers, fixed PostgreSQL workloads"
system: "PostgreSQL 17.9"
links:
  - { label: "Stock results (Arm A)", url: "https://github.com/mosTavassoli/pgrace/tree/arm-c/results/ai-code-race/RESULTS.md" }
  - { label: "Stock follow-up (Arm B)", url: "https://github.com/mosTavassoli/pgrace/tree/arm-c/results/ai-code-race-b/RESULTS.md" }
  - { label: "Room-booking results (Arm C)", url: "https://github.com/mosTavassoli/pgrace/tree/arm-c/case-studies/ai-code-race-c/RESULTS-2026-12-20.md" }
---

`synchronized` can keep two threads apart in one JVM. It can't stop two app instances sharing a database from double-booking a room. In the final room-booking run, our handwritten JVM-local control committed overlaps across instances in **95 of 100 trials**. The ordinary check-then-insert control committed overlaps in **100 of 100**. A control that locked the room row, checked for overlap, then inserted in the same transaction had none.

The database can also keep the right rows while the app gives the wrong answer. In the [18 December host gate](https://github.com/mosTavassoli/pgrace/tree/arm-c/case-studies/ai-code-race-c#full-host-gate-rerun-18-december-2026), a handwritten PostgreSQL exclusion constraint blocked every committed overlap, but **22 of 100 overlap trials** leaked a deadlock (`40P01`) to callers instead of returning `RoomUnavailable`. The data held. The API contract didn't.

## What the AI answers did

We tested two tasks: reserve the last item in stock, and book a room without overlapping another booking. **No violation was observed in the 28 runnable AI answers under these workloads.**

- **Stock, Arms A and B:** All 20 answers ran. Each trial left stock at zero with exactly one reservation and one successful caller. Arm B removed the explicit concurrency sentence; two answers needed the separately reported secondary extractor.
- **Room booking, Arm C:** Eight of ten answers ran. All 72 smoke checks passed. Across 1,600 race trials, we saw no committed overlaps, DB or API mismatches, or errors. One answer used the exclusion constraint with `ON CONFLICT … DO NOTHING` and had no deadlock errors in these trials. Two other exclusion-constraint answers were rejected for migration formatting, as the static review anticipated. Their runtime behavior is unknown.

The room-booking run took three attempts. The first two stopped on harness faults before any answer was extracted. Both remain inconclusive. The owner approved two explicit exceptions to the stop rule. A trusted dry run passed before the final attempt.

## What to do

- Race the service through two instances sharing one disposable database. Release callers together and try both conflicting requests and requests that should all succeed.
- Check committed rows from a fresh connection. Assert exactly one reservation, not just stock zero. For bookings, check for overlapping intervals and match returned IDs to committed rows.
- Count business rejections, database conflicts and unexpected errors separately. Run a deliberately unsafe control first. If your test can't catch that failure, don't trust a green result.

I used [pgrace](https://github.com/mosTavassoli/pgrace), an Apache-2.0 Java library you can use in JUnit tests. Version `0.1.0` is on [Maven Central](https://central.sonatype.com/artifact/io.github.mostavassoli/pgrace).

## Limits and disclosure

These are small samples with fixed workloads, not a model ranking or a general failure rate. The prompts and fixtures gave cues about concurrency, even without the explicit sentence in Arm B. Passing does not prove correctness.

I collected the answers and ran every VM step. Claude helped build the fixture, harness and scripts and draft the write-up. GPT-6.3 Astra and GPT-6.2 Sol reviewed the work. The results links above go live after the study branch is pushed.
