---
title: "Does the outbox pattern prevent lost Kafka events?"
date: "2026-12-06"
format: finding
highlight: true
highlightText: "Outbox failure replay: watch an event get lost or duplicated"
shortName: "Outbox"
system: "Kafka 4.2.1 + PostgreSQL 17.11"
summary: "A naive dual write lost its Kafka event after the database committed; the outbox delivered at the same crash point but duplicated an event when the relay died after Kafka acknowledged it."
tags: [kafka, databases, distributed-systems, testing]
series: "Patterns under failure"
project: streamjack
outcome: reproduced
outcomeText: "Naive: event lost"
outcomeHeld: "Outbox: duplicate, no loss"
verdict: failure-found
failureLine: "The database committed. The Kafka event never arrived."
limits: "Tested: Windows host and Ubuntu CI · Kafka 4.2.1 · PostgreSQL 17.11 · one partition · one active relay · deliberate crash points"
replay:
  title: "Failure replay: lost versus duplicated events"
  guess:
    title: "Guess what survives the crash"
    intro: "Three crashes I tested with real Kafka and PostgreSQL. Guess first, then watch."
    question: "What does the consumer find?"
    options: ["Nothing", "One event", "Two events"]
    rounds:
      - setup: "A service saves an order in PostgreSQL. It is killed before it sends the event to Kafka."
        scenario: "Naive dual write"
        steps: [1, 3]
        answer: "Nothing"
      - setup: "Now with an outbox: the order and its event are saved in one transaction. The service is killed at the same point."
        scenario: "Outbox"
        steps: [1, 5]
        answer: "One event"
      - setup: "The outbox relay sends the event and Kafka confirms it. The relay is killed before it marks the event as sent."
        scenario: "Outbox"
        steps: [6, 11]
        answer: "Two events"
  components:
    - { id: service, label: "Service", icon: service, kind: process }
    - { id: postgres, label: "PostgreSQL", icon: postgresql, kind: database, tables: ["orders", "outbox"] }
    - { id: relay, label: "Relay", icon: relay, kind: process }
    - { id: kafka, label: "Kafka", icon: apachekafka, kind: broker, topics: ["orders"] }
    - { id: consumer, label: "Consumer", icon: consumer, kind: process }
  scenarios:
    - name: "Naive dual write"
      steps:
        - from: service
          to: postgres
          kind: move
          caption: "The service handles the request and commits the business row in PostgreSQL."
          effects: [{ component: postgres, table: "orders", add: row }]
          status:
            service: { text: "request handled", tone: ok }
            postgres: { text: "orders 1", tone: ok }
            kafka: "0 messages"
            consumer: "waiting to check"
        - to: service
          kind: crash
          caption: "The service is killed after commit but before it sends to Kafka."
          status: { service: { text: "crashed before send", tone: fail } }
        - to: kafka
          kind: result
          caption: "The committed row survives, but the consumer finds no Kafka event."
          status:
            postgres: "orders 1 · row survived"
            kafka: { text: "0 messages · event lost", tone: fail }
            consumer: "no event found"
          outcomes: [{ label: "row ✓", ok: true }, { label: "event ✗", ok: false }]
    - name: "Outbox"
      steps:
        - from: service
          to: postgres
          kind: move
          caption: "PostgreSQL commits the business row and the pending outbox row in the same transaction."
          effects:
            - { component: postgres, table: "orders", add: row }
            - { component: postgres, table: "outbox", add: row }
          status:
            service: { text: "request handled", tone: ok }
            postgres: { text: "1 row · outbox pending", tone: ok }
            kafka: "0 messages"
            consumer: "waiting to check"
        - to: service
          kind: crash
          caption: "The service is killed at the same post-commit crash point."
          status: { service: { text: "crashed after commit", tone: fail } }
        - from: postgres
          to: relay
          kind: move
          caption: "The relay starts and picks up the pending outbox entry."
          status: { relay: { text: "picked up entry", tone: ok } }
        - from: relay
          to: kafka
          kind: move
          caption: "The relay publishes the pending event to Kafka."
          effects: [{ component: kafka, topic: "orders", add: event }]
          status:
            postgres: "orders 1 · outbox 1"
            relay: { text: "sent to Kafka", tone: ok }
            kafka: { text: "1 message", tone: ok }
        - to: kafka
          kind: result
          caption: "After the service crash, the consumer finds exactly one event."
          status: { consumer: { text: "1 event found", tone: ok } }
          outcomes: [{ label: "event ✓ (once)", ok: true }]
        - from: relay
          to: kafka
          kind: move
          reset: true
          caption: "In a separate trial, the relay sends an event from a pending outbox row."
          effects:
            - { component: postgres, table: "orders", add: row }
            - { component: postgres, table: "outbox", add: row }
            - { component: kafka, topic: "orders", add: event }
          status:
            service: "request handled"
            postgres: "1 row · outbox pending"
            relay: { text: "sent to Kafka", tone: ok }
            kafka: { text: "1 message", tone: ok }
            consumer: "waiting to check"
        - from: kafka
          to: relay
          kind: move
          caption: "Kafka acknowledges the relay’s send."
          status: { kafka: { text: "1 message · acked", tone: ok } }
        - to: relay
          kind: crash
          caption: "The relay is killed after Kafka acknowledges the send but before it marks the outbox entry sent."
          status: { relay: { text: "crashed", tone: fail } }
        - to: relay
          kind: move
          caption: "A replacement relay starts and finds the entry still pending."
          status: { relay: { text: "restarted", tone: ok } }
        - from: relay
          to: kafka
          kind: move
          caption: "The replacement relay publishes the same event again."
          effects: [{ component: kafka, topic: "orders", add: event }]
          status:
            postgres: "orders 1 · outbox 1"
            relay: { text: "sent again", tone: ok }
            kafka: "2 messages (duplicate)"
        - to: kafka
          kind: result
          caption: "The consumer finds two copies at different Kafka offsets: a duplicate publish, not a lost event."
          status: { consumer: { text: "2 offsets observed", tone: ok } }
          outcomes: [{ label: "event ×2 · duplicate, not loss" }]
links:
  - { label: "Results", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/outbox-results.md" }
  - { label: "Pre-registered plan", url: "https://github.com/mosTavassoli/streamjack/blob/main/docs/outbox-plan.md" }
---

At the tested crash point, yes: the naive dual write lost the Kafka event after PostgreSQL committed, while the outbox let a relay publish it after the kill. The trade-off showed up at a different crash point: killing the relay after Kafka acknowledged the send made the replacement publish the same event again.

## What I did

I ran a plain Java request worker and a separate relay against PostgreSQL and Kafka in disposable containers. The outbox keeps a pending event in the same transaction as the business row; the relay publishes it and then marks it sent. I paused the worker just after the database commit in both the naive and outbox cases, then forcibly killed it before Kafka publication. An independent database connection and Kafka consumer checked what survived for each event ID.

## What I saw

In the 50 standalone Windows trials, each case matched the plan ten times. At the matched post-commit crash point, the naive writer left a row with no event. The outbox left a row and an unsent entry, and the relay published one event after it started. Reversing the naive write order left a ghost event in Kafka with no committed row. Killing the outbox worker before commit left neither row nor event.

When I killed the relay after Kafka acknowledged its send, the target event appeared twice, but a second, untouched request still produced exactly one event. The two copies occupied different Kafka offsets: this was a second publish, not a second read of the same record.

## What to do

- Compare the two designs at the same post-commit crash point, and check both stores by event ID.
- Kill the relay after Kafka acknowledges the send but before it marks the entry sent. Verify that pending work drains after restart.
- Check that downstream handling tolerates two records with the same event ID.

## Limits

The standalone and reactor runs used a Windows host. A separate Ubuntu CI run passed all 50 trials, ten per case. The fixture used one Kafka broker and partition, one active relay, and one forced application crash per trial. It did not test broker or database failures, concurrent relays, or downstream deduplication.

10/10 means the specified outcome recurred every time at that deliberately chosen crash point. It does not estimate how often production crashes hit that point or establish a delivery guarantee.

## Evidence

The results page includes the separate standalone and reactor reports, with database rows, outbox states, and Kafka offsets. The pre-registered plan gives the expected outcomes at each crash point.
