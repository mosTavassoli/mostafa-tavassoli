type UpstreamItem = {
  project: string;
  issue: string;
  url: string;
  problem: string;
  status: string;
  fixUrl?: string;
};

export const upstream: UpstreamItem[] = [
  {
    project: "SmallRye Reactive Messaging",
    issue: "#3636",
    url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3636",
    problem: "Share-group lock renewal",
    status: "Confirmed by a maintainer; fix not yet released",
  },
  {
    project: "SmallRye Reactive Messaging",
    issue: "#3655",
    url: "https://github.com/smallrye/smallrye-reactive-messaging/issues/3655",
    problem: "Delayed retry commit",
    status: "Reported; fix proposed (PR #3656), verified on a real broker",
    fixUrl: "https://github.com/smallrye/smallrye-reactive-messaging/pull/3656",
  },
  {
    project: "Spring Kafka",
    issue: "#5012",
    url: "https://github.com/spring-projects/spring-kafka/issues/5012",
    problem: "Silent sync ack failures",
    status: "Reported; fix proposed (PR #5017), verified",
    fixUrl: "https://github.com/spring-projects/spring-kafka/pull/5017",
  },
  {
    project: "quarkus-workshop-langchain4j",
    issue: "PR #479",
    url: "https://github.com/quarkusio/quarkus-workshop-langchain4j/pull/479",
    problem: "Workshop pull request",
    status: "Merged",
  },
];
