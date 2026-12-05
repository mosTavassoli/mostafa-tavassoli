import { verdictLabels } from "@/data/taxonomy";
import type { Finding } from "@/lib/posts";

export function TheStream({ findings }: { findings: Finding[] }) {
  return (
    <figure>
      <ol className="stream">
        {findings.map(({ slug, title, verdict }) => {
          const label = `${title} — ${verdictLabels[verdict]}`;
          return (
            <li key={slug}>
              <a href={`/writing/${slug}`} data-verdict={verdict} aria-label={label} title={label} />
            </li>
          );
        })}
      </ol>
      <figcaption className="muted">
        Every bar is a tested finding.
        <span className="stream-legend">red: failure found · teal: held · grey: inconclusive</span>
      </figcaption>
    </figure>
  );
}

export function EvidenceStrip({ verdict }: { verdict: Finding["verdict"] }) {
  return (
    <figure className="evidence-strip">
      <div className="event-stream" aria-hidden="true">
        <span /><span /><span /><span data-verdict={verdict} /><span /><span /><span />
      </div>
      <figcaption className="metadata">Verdict: {verdictLabels[verdict]}. Bars are illustrative.</figcaption>
    </figure>
  );
}
