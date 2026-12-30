With my library [pgrace](/projects/pgrace), AI sessions reproduced race conditions in five out of five randomly chosen open-source apps. One maintainer has accepted a finding, committed a fix and published a security advisory. That fix is not in a release yet, and the other findings are not confirmed.

## Working on

- **[pgrace](/projects/pgrace)** is a small JUnit library that checks whether your code still saves correct data when many requests reach PostgreSQL at the same moment. Version [0.3.0](https://github.com/mosTavassoli/pgrace/releases/tag/v0.3.0) can also race two different actions and try different start times, which helps it find some bugs it missed before. It is on [Maven Central](https://central.sonatype.com/artifact/io.github.mostavassoli/pgrace).
- **alf.io:** this ticket reservation system accepted a [promo code bug](https://github.com/alfio-event/alf.io/issues/1561) I found with pgrace. [My fix](https://github.com/alfio-event/alf.io/pull/1563) is waiting for review.
- **[streamjack](/projects/streamjack)** kills your Kafka consumer and checks what was lost. It can look for crash windows by itself. A clean run only covers the windows it tested.
- **[Second Truck](https://github.com/mosTavassoli/second-truck)** is a simulated warehouse where a program tests each way to move workers before a person decides. There is no result yet.
- **SmallRye:** my own pull request there is [#3657](https://github.com/smallrye/smallrye-reactive-messaging/pull/3657).

## Can you help?

I'm looking for five Kafka developers to try [streamjack](/projects/streamjack) on their own app and tell me what's unclear.

## What I tested

- **Five random apps, pgrace and an AI skill.** I fixed the rules first, then drew the apps from a list of 19. The sessions found 13 races worth keeping and two more that are limits the projects already accept. This doesn't show how often the races happen in real use. Project names stay private until the maintainers agree or a fix is released. [Results and limits](https://github.com/mosTavassoli/pgrace#tried-on-real-projects) · [Try the skill](https://github.com/mosTavassoli/pgrace/blob/master/skills/race-hunter/README.md)
- **Five Kafka apps, killed at their offset commits.** None lost a record. Four gave correct final results; Svix Bridge sometimes stored a message twice. Five apps are a small sample. [Study](https://github.com/mosTavassoli/streamjack/blob/main/studies/outside-apps/README.md)
- **Spring Batch, 20 simultaneous launches.** All 100 trials produced one execution, and PostgreSQL rejected the other 1,900 attempts. [Finding](/writing/spring-batch-postgresql-serialization-failures)
- **AI-written reservation code.** Claude and ChatGPT wrote the same service 20 times, and none of the versions oversold in my test. That is a small sample, not proof. [Results and limits](https://github.com/mosTavassoli/pgrace/blob/master/results/ai-code-race-b/RESULTS.md)
- **Urlaubsverwaltung, in a real browser.** I also reproduced its leave-request race with automated clicks. [Reproducer](https://github.com/mosTavassoli/urlaubsverwaltung-7258)

## Published

- **Dec 23:** my Foojay article, [The JPA stock race your Spring test can hide](https://foojay.io/today/jpa-stock-race-spring-tests/).

Updated: 2026-12-30
