export const tags = [
  "distributed-systems", "kafka", "kubernetes", "java", "spring", "quarkus",
  "databases", "postgresql", "architecture", "ai-systems", "security", "testing", "leadership",
] as const;

export const formats = ["finding", "deep-dive", "decision", "note", "log"] as const;
export const formatLabels = {
  finding: "Finding", "deep-dive": "Deep dive", decision: "Decision", note: "Note", log: "Log",
};

export const verdictLabels = {
  "failure-found": "Failure observed",
  held: "Held under test",
  inconclusive: "Inconclusive",
};

export const tagLabels = {
  "distributed-systems": "Distributed systems",
  kafka: "Kafka",
  kubernetes: "Kubernetes",
  java: "Java",
  spring: "Spring",
  quarkus: "Quarkus",
  databases: "Databases",
  postgresql: "PostgreSQL",
  architecture: "Architecture",
  "ai-systems": "AI systems",
  security: "Security",
  testing: "Testing",
  leadership: "Leadership",
};
