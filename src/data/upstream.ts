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

export const upstreamCheckedAt = "2026-12-10";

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
    project: "Quarkus LangChain4j workshop",
    issue: "PR #479",
    url: "https://github.com/quarkusio/quarkus-workshop-langchain4j/pull/479",
    problem: "Configurable endpoint for OpenAI-compatible models",
    kind: "pr",
    state: "merged",
    status: "Merged",
  },
];
