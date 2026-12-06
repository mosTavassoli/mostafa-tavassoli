import { getFindingIssue, upstreamIssueStatus } from "@/lib/findings";
import type { Finding } from "@/lib/posts";
import { FindingOutcome } from "./finding-card";

export function FindingsGlance({ findings }: { findings: Finding[] }) {
  const rows = findings.map((finding) => ({ finding, issue: getFindingIssue(finding) }));
  const reported = new Set(rows.flatMap(({ issue }) => issue ? [issue.url] : [])).size;

  return (
    <section className="lab-glance" aria-labelledby="findings-glance">
      <header className="lab-glance-header">
        <h2 id="findings-glance">Findings at a glance</h2>
        <p className="metadata">{findings.length} tested · {reported} reported upstream</p>
      </header>
      <ol className="lab-glance-list" role="list" aria-label="Findings, newest first">
        {rows.map(({ finding, issue }) => (
          <li key={finding.slug}>
            <a href={`/writing/${finding.slug}`} className="lab-glance-row">
              <span className="lab-glance-subject">{finding.shortName ?? finding.system ?? finding.title}</span>
              <FindingOutcome finding={finding} />
              {issue && <span className="lab-glance-upstream">{upstreamIssueStatus(issue)}</span>}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
