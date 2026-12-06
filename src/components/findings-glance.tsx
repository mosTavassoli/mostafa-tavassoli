import { getFindingIssue, upstreamIssues, upstreamIssueStatus } from "@/lib/findings";
import type { Finding } from "@/lib/posts";
import { FindingOutcome } from "./finding-card";

function UpstreamProof() {
  if (!upstreamIssues.length) return null;
  const projects = [...new Set(upstreamIssues.map(({ project }) => project))];
  const names = new Intl.ListFormat("en", { type: "conjunction" }).formatToParts(projects);
  const confirmed = upstreamIssues.filter(({ state }) => state === "confirmed" || state === "fixed").length;
  const verified = upstreamIssues.filter(({ fixVerified }) => fixVerified).length;
  const fixed = upstreamIssues.filter(({ state }) => state === "fixed").length;

  return (
    <p className="lab-glance-proof">
      Bugs found in {names.map(({ type, value }, i) => type === "element" ? <span key={i}>{value}</span> : value)}
      {confirmed > 0 && ` · ${confirmed} confirmed by a maintainer`}
      {verified > 0 && ` · ${verified} proposed ${verified === 1 ? "fix" : "fixes"} verified on a real broker`}
      {fixed > 0 && ` · ${fixed} fixed upstream`}
    </p>
  );
}

export function FindingsGlance({ findings }: { findings: Finding[] }) {
  const rows = findings.map((finding) => ({ finding, issue: getFindingIssue(finding) }));
  const reported = new Set(rows.flatMap(({ issue }) => issue ? [issue.url] : [])).size;

  return (
    <section className="lab-glance" aria-labelledby="findings-glance">
      <header className="lab-glance-header">
        <h2 id="findings-glance">Findings at a glance</h2>
        <p className="metadata">{findings.length} tested · {reported} reported upstream</p>
      </header>
      <UpstreamProof />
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
      <p className="lab-glance-more"><a href="/findings">All findings, with systems, versions and limits →</a></p>
    </section>
  );
}
