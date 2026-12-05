---
title: "Does Kafka replay a record after your database already committed?"
date: "2026-12-01"
format: finding
tags: [kafka, distributed-systems, testing, databases, java]
series: "Kafka under failure"
project: streamjack
summary: "Kafka redelivered the same record after a post-commit crash, but a unique key prevented a second database row."
outcome: reproduced
verdict: held
limits: "Tested: two JVMs · PostgreSQL · Kafka · scripted model · named crash points"
links:
  - { label: "DEV", url: "https://dev.to/mostavassoli/how-i-proved-a-kafka-consumer-replayed-the-same-offset-after-a-postgresql-commit-5cgo" }
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/follow-up-crash-results.md" }
---

## Question

What happens if the database commits before the Kafka consumer gets a chance to acknowledge the record?

## What I saw

I ran two real agent JVMs. The consumer was killed after the PostgreSQL row committed but before the acknowledgement. Kafka redelivered the same record to the replacement, which added no second row because of the unique key. A crash inside the transaction left no row; the replay then created one. The in-memory baseline repeated the side effect after restart.

## What it means for your design

Distinguish between rerunning the handler and duplicating its durable result. Under these failures the database held one row per customer message, not exactly-once execution. Test both sides of the database commit, since a crash before it and one after it leave different work for the replacement.

## Limits

Tested with two JVMs, PostgreSQL, Kafka, a scripted model, and named crash points.

## Evidence

The results document both crash points and the in-memory baseline. The DEV article walks through the replay after the commit.
