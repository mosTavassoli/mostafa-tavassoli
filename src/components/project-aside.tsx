import { formatDate } from "@/lib/dates";
import { summarizeFindings } from "@/lib/findings";
import type { Finding, PostSummary } from "@/lib/posts";
import { fixSteps, getRelease, upstream } from "@/lib/upstream";
import "./project-aside.css";

/** Latest version, results and related upstream reports; nothing when a project has none of them. */
export function ProjectAside({ slug, repo, posts }: { slug: string; repo: string; posts: PostSummary[] }) {
  const release = getRelease(repo);
  const findings = posts.filter((post): post is Finding => post.format === "finding");
  const reports = upstream.filter((item) => item.relatedProject === slug);
  if (!release && !findings.length && !reports.length) return null;

  return (
    <aside className="page-aside project-aside" aria-label="Project facts">
      {release && (
        <section>
          <h2 className="aside-title">Latest version</h2>
          <p><a href={release.url}>{release.version}</a> <span className="muted">{formatDate(release.date)}</span></p>
        </section>
      )}
      {findings.length > 0 && (
        <section>
          <h2 className="aside-title">Results</h2>
          <p><a href="#posts">{summarizeFindings(findings).results.replace(/\.$/, "")}</a></p>
        </section>
      )}
      {reports.length > 0 && (
        <section>
          <h2 className="aside-title">Reported upstream</h2>
          <ul role="list">
            {reports.map((item) => (
              <li key={item.url}>
                <p>{item.project} <a href={item.url}>{item.issue}</a> <span className="live-state">{fixSteps(item).findLast(({ reached }) => reached)?.label}</span></p>
                <p className="muted">{item.problem}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
