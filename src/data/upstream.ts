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
};

export const upstreamCheckedAt = "2026-12-12";

export const upstream: UpstreamItem[] = [
  {
    project: "SmallRye Reactive Messaging",
    issue: "#3636",
    url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3636",
    problem: "Share-group lock renewal",
    kind: "issue",
    state: "confirmed",
    status: "Confirmed by a maintainer; fix not yet released",
  },
  {
    project: "SmallRye Reactive Messaging",
    issue: "#3655",
    url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3655",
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
    state: "merged",
    fixVerified: true,
    status: "Confirmed as a bug; fix merged for 4.2.1 (not yet released)",
    fixUrl: "https://github.com/spring-projects/spring-kafka/pull/5017",
    fixLabel: "PR #5017 by karanratra (verified on a real broker)",
  },
  {
    project: "Spring for Apache Kafka",
    issue: "#5027",
    url: "https://github.com/spring-projects/spring-kafka/issues/5027",
    problem: "Async failure acked before retry",
    kind: "issue",
    state: "reported",
    fixVerified: true,
    status: "Reported; proposed fix verified on a real broker",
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
    project: "Micronaut Kafka",
    issue: "PR #1450",
    url: "https://github.com/micronaut-projects/micronaut-kafka/pull/1450",
    problem: "Fix for #1449 (reported by someone else): record lost when the dead-letter send fails",
    kind: "pr",
    state: "reported",
    status: "Approved by a maintainer; not yet merged",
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
