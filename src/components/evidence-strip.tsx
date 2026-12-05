import { verdictLabels } from "@/data/taxonomy";
import type { Finding } from "@/lib/posts";

export function getVerdictCounts(findings: Finding[]) {
  const counts = { "failure-found": 0, held: 0, inconclusive: 0 };
  for (const { verdict } of findings) counts[verdict]++;
  return counts;
}

export function TheStream({ findings }: { findings: Finding[] }) {
  const { "failure-found": observed, held, inconclusive } = getVerdictCounts(findings);
  const summary = [
    observed ? `${observed} ${observed === 1 ? "failure" : "failures"} observed` : null,
    held ? `${held} held under test` : null,
    inconclusive ? `${inconclusive} inconclusive` : null,
  ].filter(Boolean).join(" · ");
  return (
    <figure className="lab-stream">
      <h2 className="lab-label">The Stream</h2>
      <div className="lab-stream-track">
        <div className="lab-kill-line" aria-hidden="true"><span>kill -9</span></div>
        <ol className="lab-stream-list" aria-label="Findings, oldest to newest">
          {findings.map(({ slug, title, shortName, verdict }) => {
            const label = shortName ?? title;
            const verdictText = verdictLabels[verdict];
            return (
              <li key={slug}>
                <a href={`/writing/${slug}`} data-verdict={verdict} title={title}
                   aria-label={`${label} — ${verdictText}${shortName ? `: ${title}` : ""}`}>
                  <span className="lab-stream-bar" aria-hidden="true" />
                  <span>{label}</span>
                  <span className="lab-verdict">{verdictText}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="muted">
        {summary ? `Every bar is a tested finding: ${summary}.` : "Every bar is a tested finding."}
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
