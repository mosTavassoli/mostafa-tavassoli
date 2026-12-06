import type { Finding } from "@/lib/posts";

export function getVerdictCounts(findings: Finding[]) {
  const counts = { "failure-found": 0, held: 0, inconclusive: 0 };
  for (const { verdict } of findings) counts[verdict]++;
  return counts;
}

export function EvidenceStrip({ finding }: { finding: Pick<Finding, "outcomeText" | "verdict"> }) {
  return (
    <figure className="evidence-strip">
      <div className="event-stream" aria-hidden="true">
        <span /><span /><span data-verdict={finding.verdict} /><span /><span />
      </div>
      <figcaption className="metadata">{finding.outcomeText}. Bars are illustrative.</figcaption>
    </figure>
  );
}
