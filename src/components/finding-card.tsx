import type { Finding, PostSummary } from "@/lib/posts";
import { getThread } from "@/lib/upstream";

const outcomeLabels = {
  reproduced: "Reproduced",
  "not-reproduced": "Not reproduced",
  inconclusive: "Inconclusive",
};

export function OutcomeBadge({ outcome }: { outcome: Finding["outcome"] }) {
  return <span className="badge" data-outcome={outcome}>{outcomeLabels[outcome]}</span>;
}

export function FindingOutcome({ finding }: { finding: Pick<Finding, "outcomeText" | "verdict"> & { outcomeHeld?: string } }) {
  return <span className="finding-outcomes">
    <span className="finding-outcome" data-verdict={finding.verdict}>
      <span className="finding-outcome-dot" aria-hidden="true" />
      <span>{finding.outcomeText}</span>
    </span>
    {finding.outcomeHeld && <span className="finding-outcome" data-verdict="held">
      <span className="finding-outcome-dot" aria-hidden="true" />
      <span>{finding.outcomeHeld}</span>
    </span>}
  </span>;
}

function LiveState({ url }: { url: string }) {
  const thread = getThread(url);
  return thread ? <> <span className="live-state">{thread.state}</span></> : null;
}

export function EvidenceLinks({ links }: { links: PostSummary["links"] }) {
  if (!links.length) return null;
  return (
    <ul className="links evidence-links" aria-label="Evidence links">
      {links.map(({ label, url }) => <li key={url}><a href={url}>{label}</a><LiveState url={url} /></li>)}
    </ul>
  );
}

export function FindingCard({ post }: { post: Finding }) {
  return (
    <article className="finding-card">
      <h3><a href={`/writing/${post.slug}`}>{post.title}</a></h3>
      <p>{post.summary}</p>
      <div className="entry-meta">
        <OutcomeBadge outcome={post.outcome} />
        <FindingOutcome finding={post} />
      </div>
      <p className="limits">{post.limits}</p>
      <EvidenceLinks links={post.links} />
    </article>
  );
}
