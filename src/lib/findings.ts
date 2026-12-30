import { upstream } from "@/lib/upstream";
import { getAllPosts, type Finding } from "@/lib/posts";

export const upstreamIssues = upstream.filter(({ kind }) => kind === "issue");
type UpstreamIssue = (typeof upstreamIssues)[number];
const issueKey = (url: string) => {
  const { origin, pathname } = new URL(url);
  return origin + pathname.replace(/\/$/, "");
};
const issueByUrl = new Map(upstreamIssues.map((issue) => [issueKey(issue.url), issue]));

export function getFindingIssue(finding: Finding) {
  return finding.links.map(({ url }) => issueByUrl.get(issueKey(url))).find((issue) => issue !== undefined);
}

export const upstreamStateLabels = {
  reported: "reported",
  confirmed: "confirmed by maintainer",
  fixed: "fixed upstream",
  merged: "fix merged",
};

export function upstreamLedgerStatus(issue: UpstreamIssue) {
  const states = upstreamStateLabels;
  if (!issue.fixVerified) return states[issue.state];
  return issue.state === "reported" ? "fix verified" : `${states[issue.state]} · fix verified`;
}

export function summarizeFindings(findings: Finding[]) {
  const failures = findings.filter(({ verdict }) => verdict === "failure-found").length;
  const held = findings.filter(({ verdict }) => verdict === "held").length;
  const confirmed = upstreamIssues.filter(({ state }) => state !== "reported").length;
  return {
    results: `${findings.length} findings: ${[failures && `${failures} found a failure`, held && `${held} passed`].filter(Boolean).join(", ")}.`,
    upstream: `${upstreamIssues.length} issues reported upstream, ${confirmed} confirmed.`,
  };
}

const findingFamilies = [
  { slug: "kafka", label: "Kafka", pattern: /\bKafka\b/i },
  { slug: "smallrye", label: "SmallRye", pattern: /\bSmallRye\b/i },
  { slug: "spring", label: "Spring", pattern: /\bSpring\b/i },
  { slug: "postgresql", label: "PostgreSQL", pattern: /\bPostgreSQL\b/i },
] as const;

export type FindingFamily = (typeof findingFamilies)[number];

export function getAllFindings() {
  return getAllPosts().filter((post): post is Finding => post.format === "finding");
}

export function matchesFindingFamily(finding: Finding, family: FindingFamily) {
  // The linked issue can identify an implementation also tested in a cross-system finding.
  return family.pattern.test(`${finding.system ?? ""} ${getFindingIssue(finding)?.project ?? ""}`);
}

export function matchedFamilies(finding: Finding) {
  return findingFamilies.filter((family) => matchesFindingFamily(finding, family)).map(({ label }) => label);
}

export function getFindingFamilies(findings: Finding[]) {
  return findingFamilies.filter((family) => findings.some((finding) => matchesFindingFamily(finding, family)));
}
