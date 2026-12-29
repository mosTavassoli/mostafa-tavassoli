import { getFindingIssue, matchedFamilies, upstreamStateLabels } from "@/lib/findings";
import { utcAgeDays } from "@/lib/freshness.mjs";
import type { Finding } from "@/lib/posts";
import { upstream } from "@/lib/upstream";

const COUNT = 4;
// How far other people accepted the result: a merged or released fix counts most.
const evidence = { merged: 3, fixed: 3, confirmed: 2, reported: 1 };
// New work gets up to 3 points, fading to none after 45 days.
const freshness = (date: string, today: Date) => 3 * Math.max(0, 1 - Math.max(0, utcAgeDays(date, today)) / 45);

/** Picks the homepage boxes: pinned findings first, then the best mix of accepted, new and varied work. */
export function pickHighlights(findings: Finding[], today = new Date()) {
  const candidates = [
    ...findings.map((finding) => {
      const issue = getFindingIssue(finding);
      return {
        key: finding.slug,
        href: `/writing/${finding.slug}`,
        subject: finding.shortName ?? finding.system ?? finding.title,
        outcome: { outcomeText: finding.outcomeText, verdict: finding.verdict } as Pick<Finding, "outcomeText" | "verdict">,
        note: issue && issue.state !== "reported" ? upstreamStateLabels[issue.state] : undefined,
        pinned: finding.featured === true,
        topics: matchedFamilies(finding) as string[],
        score: (issue ? evidence[issue.state] : 0) + (finding.verdict === "failure-found" ? 1 : 0.5) + freshness(finding.date, today),
      };
    }),
    // Merged work without a post of its own takes part once its entry has a short boxText.
    ...upstream.flatMap(({ boxText, mergedAt, url, project }) => boxText && mergedAt ? [{
      key: url,
      href: url,
      subject: project,
      outcome: { outcomeText: boxText, verdict: "held" } as Pick<Finding, "outcomeText" | "verdict">,
      note: undefined,
      pinned: false,
      topics: [project],
      score: evidence.merged + freshness(mergedAt, today),
    }] : []),
  ];

  const picked: typeof candidates = [];
  while (picked.length < COUNT && picked.length < candidates.length) {
    // Each picked box about the same topic costs a point, so one subject can't fill the row.
    const value = (candidate: (typeof candidates)[number]) => candidate.pinned ? Infinity
      : candidate.score - Math.max(0, ...candidate.topics.map((topic) => picked.filter(({ topics }) => topics.includes(topic)).length));
    const rest = candidates.filter((candidate) => !picked.includes(candidate));
    picked.push(rest.reduce((best, candidate) => (value(candidate) > value(best) ? candidate : best)));
  }
  return picked;
}
