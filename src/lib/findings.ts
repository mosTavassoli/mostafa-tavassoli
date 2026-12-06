import { upstream } from "@/data/upstream";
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

export function upstreamIssueStatus(issue: UpstreamIssue) {
  const states = {
    reported: "Bug reported",
    confirmed: "Bug confirmed by maintainer",
    fixed: "Fixed upstream",
    merged: "Fix merged",
  };
  return `${states[issue.state]}${issue.fixVerified ? " · fix verified" : ""}`;
}

export function upstreamLedgerStatus(issue: UpstreamIssue) {
  const states = {
    reported: "reported",
    confirmed: "confirmed by maintainer",
    fixed: "fixed upstream",
    merged: "fix merged",
  };
  const state = issue.fixVerified && issue.state === "reported" ? "" : ` · ${states[issue.state]}`;
  return `Issue ${issue.issue}${state}${issue.fixVerified ? " · fix verified" : ""}`;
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

export function getFindingFamilies(findings: Finding[]) {
  return findingFamilies.filter((family) => findings.some((finding) => matchesFindingFamily(finding, family)));
}
