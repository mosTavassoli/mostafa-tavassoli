With my library [pgrace](/projects/pgrace), AI sessions reproduced race conditions in five out of five randomly chosen open-source apps. One maintainer has accepted a finding, committed a fix and published a security advisory. That fix is not in a release yet, and the other findings are not confirmed.

## Working on

- **[pgrace](/projects/pgrace)** is a small JUnit library that checks whether your code still saves correct data when many requests reach PostgreSQL at the same moment. Version 0.2.1 is on [Maven Central](https://central.sonatype.com/artifact/io.github.mostavassoli/pgrace).
- **[streamjack](/projects/streamjack)** kills your Kafka consumer and checks what was lost. [Version 0.7.0](https://github.com/mosTavassoli/streamjack/releases/tag/v0.7.0) can look for crash windows by itself. A clean run only covers the windows it tested.
- **[Second Truck](https://github.com/mosTavassoli/second-truck)** is a simulated warehouse where a program tests each way to move workers before a person decides. There is no result yet.

## Can you help?

I'm looking for five Kafka developers to try [streamjack](/projects/streamjack) on their own app and tell me what's unclear.

## What I tested

- **Five random apps, pgrace and an AI skill.** I fixed the rules first, then drew the apps from a list of 19. The sessions found 13 races worth keeping and two more that are limits the projects already accept. This doesn't show how often the races happen in real use. Project names stay private until the maintainers agree or a fix is released. [Results and limits](https://github.com/mosTavassoli/pgrace#tried-on-real-projects) · [Try the skill](https://github.com/mosTavassoli/pgrace/blob/master/skills/race-hunter/README.md)
- **Five Kafka apps, killed at their offset commits.** None lost a record. Four gave correct final results; Svix Bridge sometimes stored a message twice. Five apps are a small sample. [Study](https://github.com/mosTavassoli/streamjack/blob/main/studies/outside-apps/README.md)
- **Spring Batch, 20 simultaneous launches.** All 100 trials produced one execution, and PostgreSQL rejected the other 1,900 attempts. [Finding](/writing/spring-batch-postgresql-serialization-failures)
- **AI-written reservation code.** Claude and ChatGPT wrote the same service 20 times, and none of the versions oversold in my test. That is a small sample, not proof. [Results and limits](https://github.com/mosTavassoli/pgrace/blob/master/results/ai-code-race-b/RESULTS.md)

## Published and released

- **Dec 23:** my Foojay article, [The JPA stock race your Spring test can hide](https://foojay.io/today/jpa-stock-race-spring-tests/).
- **Dec 17:** Spring Kafka 4.2.1, with the fix for [#5012](https://github.com/spring-projects/spring-kafka/issues/5012) that I verified on a real broker.
- **Dec 16:** [Micronaut Kafka 6.3.2](https://github.com/micronaut-projects/micronaut-kafka/releases/tag/v6.3.2), with [my fix](https://github.com/micronaut-projects/micronaut-kafka/pull/1450) for a record lost when the dead-letter send also failed.

## Waiting on maintainers

My reports to alf.io, YAS, Urlaubsverwaltung, OpenOLAT and Svix are not confirmed yet. I also [reproduced the Urlaubsverwaltung race in a real browser](https://github.com/mosTavassoli/urlaubsverwaltung-7258), with automated clicks.

Reports to Spring Kafka and Spring Cloud Stream are still open, and so is my SmallRye pull request [#3657](https://github.com/smallrye/smallrye-reactive-messaging/pull/3657).

[See every upstream report and its status](/findings#upstream)

Updated: 2026-12-27
