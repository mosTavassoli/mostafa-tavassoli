import { summarizeFindings } from "@/lib/findings";
import { pickHighlights } from "@/lib/highlights";
import type { Finding } from "@/lib/posts";
import { FindingOutcome } from "./finding-card";

export function FindingsGlance({ findings }: { findings: Finding[] }) {
  const summary = summarizeFindings(findings);

  return (
    <section className="home-section lab-glance" aria-labelledby="findings-glance">
      <div className="lab-glance-heading">
        <h2 id="findings-glance">Findings at a glance</h2>
        <a href="/findings">All {findings.length} findings →</a>
      </div>
      <p className="lab-glance-proof">
        {summary.results} {summary.upstream}
      </p>
      <ol className="lab-glance-list" role="list" aria-label="Selected findings and fixes">
        {pickHighlights(findings).map(({ key, href, subject, outcome, note }) => (
          <li key={key}>
            <a href={href} className="lab-glance-row">
              <span className="lab-glance-subject">{subject}</span>
              <FindingOutcome finding={outcome} />
              {note && <span className="lab-glance-note">{note}</span>}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
