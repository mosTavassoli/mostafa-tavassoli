import { verdictLabels } from "@/data/taxonomy";
import type { Finding } from "@/lib/posts";

export function TheStream({ findings }: { findings: Finding[] }) {
  // The same information as the colors, in words.
  const count = (verdict: Finding["verdict"]) => findings.filter((finding) => finding.verdict === verdict).length;
  const observed = count("failure-found");
  const held = count("held");
  const inconclusive = count("inconclusive");
  const summary = [
    observed ? `${observed} ${observed === 1 ? "failure" : "failures"} observed` : null,
    held ? `${held} held under test` : null,
    inconclusive ? `${inconclusive} inconclusive` : null,
  ].filter(Boolean).join(" · ");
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
        Every bar is a tested finding: {summary}.
        <span className="stream-legend">Red: failure observed · teal: held under test · grey: inconclusive. Each result is bounded by the limits stated in its post.</span>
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
