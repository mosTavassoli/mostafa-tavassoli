Preparing the January rerun of the Kubernetes consumer-shutdown study.

My SmallRye pull request [#3657](https://github.com/smallrye/smallrye-reactive-messaging/pull/3657) is open. I closed [#3660](https://github.com/smallrye/smallrye-reactive-messaging/pull/3660) after verifying the maintainer's proposed fix for the [Quarkus #59130](https://github.com/quarkusio/quarkus/issues/59130) message-type bug in [#3460](https://github.com/smallrye/smallrye-reactive-messaging/pull/3460), which is still open.

Spring for Apache Kafka [#5012](https://github.com/spring-projects/spring-kafka/issues/5012): confirmed as a bug; fix merged for 4.2.1 (not yet released). karanratra authored [PR #5017](https://github.com/spring-projects/spring-kafka/pull/5017); I verified it before and after on a real broker on Windows.

After the rerun: does an AI agent reading Kafka events produce the same simulated effect twice when an event is redelivered?

Updated: 2026-12-10
