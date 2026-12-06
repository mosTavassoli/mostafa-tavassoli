import { upstream } from "@/data/upstream";
import type { Finding } from "@/lib/posts";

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
