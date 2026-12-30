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

![Ten numbered suitcases on two baggage belts, with an empty dashed outline where number 7 should be. Headline: "We landed without your bag." The numbers below say 10 sent, 9 arrived.](/projects/streamjack-lost-bag.png)
