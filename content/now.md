The Kubernetes consumer-shutdown study is complete. In a pre-registered Linux follow-up run on a local kind cluster, forcing a Kafka consumer to stop replayed the record 10/10 times at both checkpoints, but doubled the database effect only when the first write had already committed. Only the early checkpoint was tested with a graceful stop; the record was not replayed in any of those 10 trials. [Plan, results and limits](https://github.com/mosTavassoli/streamjack/blob/main/docs/k8s-consumer-results.md). I'm writing it up as a full finding for January.

My SmallRye pull request [#3657](https://github.com/smallrye/smallrye-reactive-messaging/pull/3657) is open. I closed [#3660](https://github.com/smallrye/smallrye-reactive-messaging/pull/3660) after verifying the maintainer's proposed fix for the [Quarkus #59130](https://github.com/quarkusio/quarkus/issues/59130) message-type bug in [#3460](https://github.com/smallrye/smallrye-reactive-messaging/pull/3460), which is still open.

Spring for Apache Kafka [#5012](https://github.com/spring-projects/spring-kafka/issues/5012): confirmed as a bug; fix merged for 4.2.1 (not yet released). karanratra authored [PR #5017](https://github.com/spring-projects/spring-kafka/pull/5017); I verified it before and after on a real broker on Windows.

Next: does an AI agent reading Kafka events produce the same simulated effect twice when an event is redelivered? I'm turning that question into a short live demo: a simulated refund, a consumer stopped at the wrong moment, and a ledger that shows whether the refund was recorded once or twice.

Updated: 2026-12-11
