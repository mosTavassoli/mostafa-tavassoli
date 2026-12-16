---
title: "Why concurrent Spring Batch launches can fail with PostgreSQL 40001"
date: "2026-12-16"
format: finding
tags: [postgresql, databases, spring, java, testing]
series: "PostgreSQL under contention"
project: pgrace
summary: "Every trial left one completed Spring Batch execution, but all 1,900 losing calls surfaced PostgreSQL serialization failures."
outcome: reproduced
outcomeText: "One execution; losers got 40001"
verdict: held
shortName: "Concurrent batch launches"
system: "Spring Batch 6.1.0 + PostgreSQL 17.9"
limits: "Tested: one machine · one JVM · JDBC repository · SERIALIZABLE create · synthetic tasklet"
links:
  - { label: "Results", url: "https://github.com/mosTavassoli/pgrace/blob/00e2770/results/case-studies/spring-batch/RESULTS.md" }
  - { label: "Plan", url: "https://github.com/mosTavassoli/pgrace/blob/00e2770/results/case-studies/spring-batch/PLAN.md" }
  - { label: "Integration test", url: "https://github.com/mosTavassoli/pgrace/blob/00e2770/case-studies/spring-batch/src/test/java/example/ConcurrentLaunchTest.java" }
---

When concurrent Spring Batch calls launched the same job, one execution completed in each trial. Every losing call got PostgreSQL SQLSTATE `40001`, not a Spring Batch exception saying the job was already running or complete. Those are different outcomes for the caller even when the database ends up with the right rows.

## What I tested

The [Spring Batch 6.1.0 repository documentation][spring-repository] states:

> The isolation level in the `create*` method attributes is specified separately to ensure that, when jobs are launched, if two processes try to launch the same job at the same time, only one succeeds. The default isolation level for that method is `SERIALIZABLE`, which is quite aggressive.

Here, the same job means the same `JobInstance`: a job name plus its identifying parameters. The [`JobOperator.start` Javadoc][spring-start] documents exceptions for an instance whose execution is already running or has completed successfully. That is different from promising that every race to create the instance will return one of those exceptions.

## Setup

The experiment ran 100 trials against PostgreSQL 17.9 with Spring Batch 6.1.0. At the start of each trial, pgrace committed a cleanup of the batch metadata and released 20 worker threads together. All called the synchronous `JobOperator.start` with the same job name and identifying parameter. The job had one tasklet that waited two seconds and completed. There were no launch retries.

The test used the JDBC `JobRepository` and Spring Batch's PostgreSQL schema. A smoke check ran `SHOW transaction_isolation` on the connection bound to the actual `createJobExecution` transaction. It returned `serializable`. The smoke check also confirmed that the tasklet ran on the caller's thread and that a separate connection could read its `COMPLETED` status when the launch returned. The probe was removed before measurement.

## Results

| Launch outcome | Calls |
| --- | ---: |
| Returned normally | 100 |
| Already running or already complete | 0 |
| PostgreSQL serialization failure (`40001`) | 1,900 |
| Other unexpected error | 0 |

Every trial had one normal return. After all workers finished, queries against committed data found one row in `BATCH_JOB_INSTANCE` and one matching row in `BATCH_JOB_EXECUTION`, with status `COMPLETED`. The execution query counted all matching rows, not just completed ones. Counting only completions could miss a second execution that was created but never finished.

All 1,900 losing calls threw Spring's `CannotAcquireLockException`, wrapping PostgreSQL `40001`. The SQLSTATE tells you what happened: a serialization failure, not a deadlock or an already-running job.

## Why PostgreSQL returns `40001`

PostgreSQL's [`SERIALIZABLE` isolation][pg-isolation] lets transactions run concurrently, but their committed effects must be consistent with some order in which they ran one at a time. PostgreSQL uses Serializable Snapshot Isolation to detect read/write dependencies that could make that impossible. Rather than let conflicting transactions commit, it can abort one and report `40001`.

Consider two launch transactions that both read the same job key as absent and then try to create it. In a serial run, the second would see the row inserted by the first. Spring Batch's default schema also has a unique constraint on the job name and key. That constraint prevents two committed instance rows; it does not promise that the loser gets a business exception instead of a database error. Here the losers got `40001`. This is one possible sequence. The experiment did not trace the exact SQL interleaving. Other timings and configurations can give different outcomes.

## What to do

- **Handle both kinds of non-winning outcome.** Test the documented already-running and already-complete responses as well as `40001`. Inspect SQLSTATE in the exception cause chain instead of treating every `CannotAcquireLockException` as the same condition.
- **Retry the decision, not just the failed SQL.** [PostgreSQL recommends retrying the whole transaction][pg-retries], including the reads and logic that chose the write. If the launcher owns that transaction, start a fresh attempt only if retrying the launch is safe. Keep the same identifying parameters, bound attempts, and use backoff with jitter. A fresh attempt may find that the other caller already started or completed the job. Do not retry an already-complete response as though it were a transient conflict. This experiment did not test retries.
- **Check what committed.** Record caller outcomes separately from instance and execution counts. A rejected call does not prove that the winning call finished, and a single completed row does not establish that external side effects ran once.

## Limits

This was a single-machine interoperability study. The docs describe separate processes; the test used threads in one JVM sharing a `DataSource`. A common start gate does not force SQL overlap, and a synthetic tasklet does not represent a production workload. No duplicate was observed under this setup. That does not prove it cannot happen in other configurations. The test did not cover restarts, crashes, or external effects.

## Evidence

See the [results and raw logs][results], the [pre-registered plan][plan], and the [copyable integration test][test].

*AI coding tools helped build and run the experiment and draft this article. I reviewed the results.*

[spring-repository]: https://docs.spring.io/spring-batch/reference/job/configuring-repository.html#txConfigForJobRepository
[spring-start]: https://docs.spring.io/spring-batch/reference/api/org/springframework/batch/core/launch/JobOperator.html#start(org.springframework.batch.core.job.Job,org.springframework.batch.core.job.parameters.JobParameters)
[pg-isolation]: https://www.postgresql.org/docs/17/transaction-iso.html#XACT-SERIALIZABLE
[pg-retries]: https://www.postgresql.org/docs/17/mvcc-serialization-failure-handling.html
[results]: https://github.com/mosTavassoli/pgrace/blob/00e2770/results/case-studies/spring-batch/RESULTS.md
[plan]: https://github.com/mosTavassoli/pgrace/blob/00e2770/results/case-studies/spring-batch/PLAN.md
[test]: https://github.com/mosTavassoli/pgrace/blob/00e2770/case-studies/spring-batch/src/test/java/example/ConcurrentLaunchTest.java
