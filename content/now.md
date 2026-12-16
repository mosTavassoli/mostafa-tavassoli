My main project is [pgrace](/projects/pgrace), a small JUnit library that checks whether your code still saves correct data when many identical requests reach PostgreSQL at the same moment. Version 0.1.0 is on [Maven Central](https://central.sonatype.com/artifact/io.github.mostavassoli/pgrace).

My Foojay article, "The JPA stock race your Spring test can hide", is scheduled for December 23.

I used pgrace for two pre-registered studies. In a [Spring Batch case study](/writing/spring-batch-postgresql-serialization-failures), 100 trials with 20 simultaneous launches of the same job always produced one execution; PostgreSQL rejected the other 1,900 attempts with serialization failures. In an [AI-code experiment](https://github.com/mosTavassoli/pgrace/blob/master/results/ai-code-race-b/RESULTS.md), I asked Claude and ChatGPT for the same reservation service 20 times, with and without an explicit concurrency requirement. None of the generated implementations oversold in my test. That is a small, constrained sample, not proof; the limits are in the results.

Micronaut Kafka [#1449](https://github.com/micronaut-projects/micronaut-kafka/issues/1449) (reported by someone else): when sending a failed record to the dead-letter topic also failed, the offset was still committed, so the record was lost. My fix, [PR #1450](https://github.com/micronaut-projects/micronaut-kafka/pull/1450), makes single-record listeners retry instead of skipping the record. It was merged on Dec 16 and released the same day in [Micronaut Kafka 6.3.2](https://github.com/micronaut-projects/micronaut-kafka/releases/tag/v6.3.2).

Still open: Spring Kafka [#5090](https://github.com/spring-projects/spring-kafka/issues/5090) (a share-group listener's offset is accepted before its returned future finishes), Spring Cloud Stream [#3373](https://github.com/spring-cloud/spring-cloud-stream/issues/3373) with my proposed fix [#3374](https://github.com/spring-cloud/spring-cloud-stream/pull/3374), and my SmallRye pull request [#3657](https://github.com/smallrye/smallrye-reactive-messaging/pull/3657). The Spring Kafka [#5012](https://github.com/spring-projects/spring-kafka/issues/5012) fix, which I verified on a real broker, is merged for 4.2.1 but not yet released.

[streamjack](/projects/streamjack) is paused. I'm looking for one Kafka developer who has never seen it to check whether its reports are understandable without me.

Updated: 2026-12-16
