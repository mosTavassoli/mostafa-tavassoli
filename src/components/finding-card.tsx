import type { Finding, NoteSummary } from "@/lib/posts";

const outcomeLabels = {
  reproduced: "Reproduced",
  "not-reproduced": "Not reproduced",
  inconclusive: "Inconclusive",
};

export function OutcomeBadge({ outcome }: { outcome?: Finding["outcome"] }) {
  return <span className="badge" data-outcome={outcome}>{outcome ? outcomeLabels[outcome] : "No test outcome"}</span>;
}

export function EvidenceLinks({ links }: { links: NoteSummary["links"] }) {
  if (!links.length) return null;
  return (
    <ul className="links evidence-links" aria-label="Evidence links">
      {links.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
    </ul>
  );
}

export function FindingCard({ note }: { note: Finding }) {
  return (
    <article className="finding-card">
      <h3><a href={`/notes/${note.slug}`}>{note.title}</a></h3>
      <p>{note.summary}</p>
      <OutcomeBadge outcome={note.outcome} />
      <p className="limits">{note.limits}</p>
      <EvidenceLinks links={note.links} />
    </article>
  );
}
