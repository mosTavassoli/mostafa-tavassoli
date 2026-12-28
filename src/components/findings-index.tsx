import { getFindingFamilies, getFindingIssue, matchesFindingFamily, summarizeFindings, upstreamLedgerStatus, type FindingFamily } from "@/lib/findings";
import type { Finding } from "@/lib/posts";
import { FindingOutcome } from "./finding-card";
import "./findings-index.css";

export function FindingsIndex({ findings, family }: { findings: Finding[]; family?: FindingFamily }) {
  const families = getFindingFamilies(findings);
  const rows = family ? findings.filter((finding) => matchesFindingFamily(finding, family)) : findings;

  const summary = summarizeFindings(findings);

  return (
    <section className="findings-index">
      <h1>{family ? `Findings: ${family.label}` : "Findings"}</h1>
      <p className="lede">Tested systems, observed outcomes, and the limits of each result.</p>
      {!family && <p className="findings-summary">{summary.results} <a href="#upstream">{summary.upstream}</a></p>}
      <nav aria-label="Filter findings by system">
        <ul className="finding-filters" role="list">
          <li><a href="/findings" aria-current={!family ? "page" : undefined}>All systems</a></li>
          {families.map(({ slug, label }) => (
            <li key={slug}><a href={`/findings/${slug}`} aria-current={family?.slug === slug ? "page" : undefined}>{label}</a></li>
          ))}
        </ul>
      </nav>
      <table className="findings-table" role="table">
        <caption className="sr-only">{family ? `${family.label} findings` : "All findings"}, newest first</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">System + version</th>
            <th scope="col" role="columnheader">Question</th>
            <th scope="col" role="columnheader">Outcome</th>
            <th scope="col" role="columnheader">Upstream</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((finding) => {
            const issue = getFindingIssue(finding);
            return (
              <tr key={finding.slug} role="row">
                <td className="finding-system" role="cell">
                  {finding.system ?? "—"}
                </td>
                <th scope="row" role="rowheader">
                  <a className="finding-question" href={`/writing/${finding.slug}`}>{finding.title}</a>
                  <p className="finding-limits">{finding.limits}</p>
                </th>
                <td role="cell">
                  <FindingOutcome finding={finding} />
                </td>
                <td className={issue ? undefined : "finding-no-issue"} role="cell">
                  {issue ? <><a className="finding-issue" href={issue.url}>Issue {issue.issue}</a> · {upstreamLedgerStatus(issue)}</> : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
