import { upstream } from "@/data/upstream";
import type { Finding } from "@/lib/posts";
import { CopyCommand } from "./copy-command";
import { FindingOutcome } from "./finding-card";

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
      <FindingOutcome finding={finding} />
      <p className="limits">{finding.limits}</p>
      <div className="lab-terminal">
        <p className="lab-label">Reproduce</p>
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
