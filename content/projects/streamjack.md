---
title: "streamjack"
summary: "Kill your Kafka consumer mid-flight and see what you lost: a real broker, a forced kill, a restart, and a verdict for every record."
status: active
repo: "https://github.com/mosTavassoli/streamjack"
tags: [kafka, testing, distributed-systems, java, quarkus]
order: 1
---

Your consumer crashes halfway through a record. After the restart, is that record processed, repeated, or gone? streamjack runs that crash against a real Kafka broker and tells you.

It can also look for crash windows by itself, and check results stored outside Kafka, for example in a database. A clean run only covers the windows it tested.

**[Try it on GitHub](https://github.com/mosTavassoli/streamjack)**
