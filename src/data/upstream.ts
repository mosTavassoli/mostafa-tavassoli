type UpstreamItem = {
  project: string;
  issue: string;
  url: string;
  problem: string;
  status: string;
  kind: "issue" | "pr";
  state: "reported" | "confirmed" | "fixed" | "merged";
  fixVerified?: boolean;
  fixUrl?: string;
  fixLabel?: string;
  /** The first version that contains the fix, once someone checked it. */
  releasedIn?: string;
  /** At most 45 characters. Lets merged work without its own post appear in the homepage boxes. */
  boxText?: string;
  /** The slug of my project that reproduced it or whose experiment led to it; its page then lists the report. */
  relatedProject?: "pgrace" | "streamjack";
};

// Facts such as open, closed and merged come from github-facts.json (see src/lib/upstream.ts).
// This is the day a person last reviewed the wording below; the weekly reminder starts from it.
export const upstreamCheckedAt = "2026-12-27";

export const upstream: UpstreamItem[] = [
  {
    project: "SmallRye Reactive Messaging",
    issue: "#3636",
    url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3636",
    relatedProject: "streamjack",
    problem: "Share-group lock renewal",
    kind: "issue",
    state: "confirmed",
    status: "Confirmed by a maintainer; fix not yet released",
  },
  {
    project: "SmallRye Reactive Messaging",
    issue: "#3655",
    url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3655",
    relatedProject: "streamjack",
    problem: "Delayed retry commit",
    kind: "issue",
    state: "reported",
    fixVerified: true,
    status: "Reported; proposed fix verified on a real broker",
    fixUrl: "https://github.com/smallrye/smallrye-reactive-messaging/pull/3656",
    fixLabel: "PR #3656",
  },
  {
    project: "Spring for Apache Kafka",
    issue: "#5012",
    url: "https://github.com/spring-projects/spring-kafka/issues/5012",
    problem: "Silent sync ack failures",
    kind: "issue",
    state: "fixed",
    fixVerified: true,
    status: "Confirmed as a bug; fix released in 4.2.1",
    releasedIn: "4.2.1",
    fixUrl: "https://github.com/spring-projects/spring-kafka/pull/5017",
    fixLabel: "PR #5017 by karanratra (verified on a real broker)",
  },
  {
    project: "Spring for Apache Kafka",
    issue: "#5027",
    url: "https://github.com/spring-projects/spring-kafka/issues/5027",
    relatedProject: "streamjack",
    problem: "Async failure acked before retry",
    kind: "issue",
    state: "reported",
    fixVerified: true,
    status: "Reported; proposed fix verified on a real broker, but a maintainer asked for changes",
    fixUrl: "https://github.com/spring-projects/spring-kafka/pull/5028",
    fixLabel: "PR #5028",
  },
  {
    project: "Spring for Apache Kafka",
    issue: "#5090",
    url: "https://github.com/spring-projects/spring-kafka/issues/5090",
    problem: "Share listener accepts before its future completes",
    kind: "issue",
    state: "reported",
    status: "Reported",
  },
  {
    project: "Spring Cloud Stream",
    issue: "#3373",
    url: "https://github.com/spring-cloud/spring-cloud-stream/issues/3373",
    problem: "Polled record committed when the DLQ send fails",
    kind: "issue",
    state: "reported",
    fixVerified: true,
    status: "Reported; my proposed fix verified on a real broker",
    fixUrl: "https://github.com/spring-cloud/spring-cloud-stream/pull/3374",
    fixLabel: "PR #3374",
  },
  {
    project: "alf.io",
    issue: "#1561",
    url: "https://github.com/alfio-event/alf.io/issues/1561",
    relatedProject: "pgrace",
    problem: "Promo code limit exceeded when two multi-ticket reservations are paid at once",
    kind: "issue",
    state: "confirmed",
    status: "Accepted by the project; my proposed fix is waiting for review",
    fixUrl: "https://github.com/alfio-event/alf.io/pull/1563",
    fixLabel: "PR #1563",
  },
  {
    project: "OpenOLAT",
    issue: "#114",
    url: "https://github.com/OpenOLAT/OpenOLAT/issues/114",
    relatedProject: "pgrace",
    problem: "Simultaneous bookings exceed the maximum number of participants of an appointment",
    kind: "issue",
    state: "reported",
    status: "Reported; reproduced with pgrace at service level, a row lock stopped it in the test",
  },
  {
    project: "Urlaubsverwaltung",
    issue: "#7258",
    url: "https://github.com/urlaubsverwaltung/urlaubsverwaltung/issues/7258",
    relatedProject: "pgrace",
    problem: "Simultaneous leave requests overlap or exceed the remaining vacation days",
    kind: "issue",
    state: "reported",
    status: "Reported; reproduced with pgrace through the web form handler, and later in a real browser with automated clicks",
  },
  {
    project: "YAS",
    issue: "#1614",
    url: "https://github.com/nashtech-garage/yas/issues/1614",
    relatedProject: "pgrace",
    problem: "Concurrent service calls lose stock and coupon updates",
    kind: "issue",
    state: "reported",
    status: "Reported; reproduced with pgrace in service-level tests, probably not reached by checkout today",
  },
  {
    project: "Svix",
    issue: "#2926",
    url: "https://github.com/svix/svix-webhooks/issues/2926",
    relatedProject: "streamjack",
    problem: "Retries blocked for up to 5 minutes after a dropped request; one message can be stored twice",
    kind: "issue",
    state: "reported",
    status: "Reported; the blocked retries have a standalone reproducer, the double message was seen in the streamjack experiment",
  },
  {
    project: "Micronaut Kafka",
    issue: "PR #1450",
    url: "https://github.com/micronaut-projects/micronaut-kafka/pull/1450",
    problem: "Fix for #1449 (reported by someone else): record lost when the dead-letter send fails",
    kind: "pr",
    state: "merged",
    status: "Merged; released in Micronaut Kafka 6.3.2",
    releasedIn: "6.3.2",
    boxText: "My lost-record fix was merged",
  },
  {
    project: "Quarkus LangChain4j workshop",
    issue: "PR #479",
    url: "https://github.com/quarkusio/quarkus-workshop-langchain4j/pull/479",
    problem: "Configurable endpoint for OpenAI-compatible models",
    kind: "pr",
    state: "merged",
    status: "Merged",
  },
];
