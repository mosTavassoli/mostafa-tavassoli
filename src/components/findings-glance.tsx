import { summarizeFindings } from "@/lib/findings";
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
      <ol className="lab-glance-list" role="list" aria-label="Featured findings, newest first">
        {findings.filter(({ featured }) => featured).map((finding) => (
          <li key={finding.slug}>
            <a href={`/writing/${finding.slug}`} className="lab-glance-row">
              <span className="lab-glance-subject">{finding.shortName ?? finding.system ?? finding.title}</span>
              <FindingOutcome finding={finding} />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
