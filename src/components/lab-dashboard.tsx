import { upstream } from "@/data/upstream";
import type { Finding } from "@/lib/posts";
import { CopyCommand } from "./copy-command";
import { getVerdictCounts } from "./evidence-strip";
import { VerdictBadge } from "./finding-card";

function issueLink(finding: Finding) {
  return finding.links.find(({ url }) => /\/issues\/\d+\/?$/.test(new URL(url).pathname));
}

export function LabGrid() {
  return (
    <div className="lab-grid" aria-hidden="true">
      <div>{Array.from({ length: 40 }, (_, index) => <span key={index} />)}</div>
      <div>{Array.from({ length: 40 }, (_, index) => <span key={index} />)}</div>
    </div>
  );
}

export function Scoreboard({ findings }: { findings: Finding[] }) {
  const counts = getVerdictCounts(findings);
  const issues = upstream.filter(({ kind }) => kind === "issue");
  const scores = [
    { label: "Findings", value: findings.length },
    { label: "Failures observed", value: counts["failure-found"], verdict: "failure-found" },
    { label: "Held under test", value: counts.held, verdict: "held" },
    { label: "Upstream reports", value: issues.length },
    { label: "Confirmed by maintainers", value: issues.filter(({ state }) => state === "confirmed").length },
    { label: "Fixes verified", value: upstream.filter(({ fixVerified }) => fixVerified).length },
    { label: "Merged", value: upstream.filter(({ state }) => state === "merged").length },
  ];

  return (
    <section className="lab-scoreboard" aria-label="Lab scoreboard">
      <dl>
        {scores.map(({ label, value, verdict }) => (
          <div key={label} data-verdict={verdict}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CaseFile({ finding }: { finding: Finding }) {
  if (!finding.caseFile) return null;
  const { before, after, reproduce } = finding.caseFile;
  const issue = issueLink(finding);
  const thread = upstream.find(({ url }) => url === issue?.url);
  const fix = thread?.fixUrl && finding.links.find(({ url }) => url === thread.fixUrl);

  return (
    <section className="home-section lab-case">
      <h2 className="lab-label">Case file</h2>
      <h3><a href={`/writing/${finding.slug}`}>{finding.title}</a></h3>
      <dl className="lab-compare">
        <div><dt className="metadata">Before</dt><dd>{before}</dd></div>
        <div><dt className="metadata"><span aria-hidden="true">→</span>After</dt><dd>{after}</dd></div>
      </dl>
      <VerdictBadge verdict={finding.verdict} />
      <p className="limits">{finding.limits}</p>
      <div className="lab-terminal">
        <p className="lab-label">Reproduce</p>
        <pre><code>{reproduce}</code></pre>
        <CopyCommand command={reproduce} />
      </div>
      {issue && (
        <p className="lab-upstream-status">
          <a href={issue.url}>{issue.label}</a>
          {thread?.fixUrl && <> · <a href={thread.fixUrl}>{fix ? fix.label : "Proposed fix"}</a></>}
          {thread && <> — {thread.status}</>}
        </p>
      )}
    </section>
  );
}

export function FindingsLedger({ findings }: { findings: Finding[] }) {
  return (
    <section className="home-section lab-ledger">
      <h2 id="findings-ledger">Findings ledger</h2>
      <div className="lab-table-scroll" role="region" aria-labelledby="findings-ledger" tabIndex={0}>
        <table>
          <caption>Tested systems and observed results. See each finding for its limits.</caption>
          <thead>
            <tr>
              <th scope="col">System</th>
              <th scope="col">What was tested</th>
              <th scope="col">Verdict</th>
              <th scope="col">Upstream</th>
              <th scope="col">Link</th>
            </tr>
          </thead>
          <tbody>
            {findings.map((finding) => {
              const issue = issueLink(finding);
              return (
                <tr key={finding.slug}>
                  <th scope="row">{finding.system ?? "—"}</th>
                  <td data-label="Tested">{finding.summary}</td>
                  <td data-label="Verdict"><VerdictBadge verdict={finding.verdict} /></td>
                  <td data-label="Upstream">{issue ? <a href={issue.url}>{issue.label}</a> : "—"}</td>
                  <td data-label=""><a href={`/writing/${finding.slug}`} aria-label={`Read finding: ${finding.title}`}>Read finding</a></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
