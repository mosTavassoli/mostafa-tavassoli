import type { Finding } from "@/lib/posts";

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
