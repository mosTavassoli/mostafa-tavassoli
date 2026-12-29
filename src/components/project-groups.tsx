import { getProjects, hasProjectPage } from "@/lib/posts";
import { upstream, upstreamCheckedAt } from "@/data/upstream";
import { Icon } from "@/components/icons";
import "./project-groups.css";

type Project = ReturnType<typeof getProjects>[number];

const checkedDate = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
}).format(new Date(upstreamCheckedAt));

function ProjectRow({ project }: { project: Project }) {
  const { slug, title, status, summary, repo } = project;
  const ownPage = hasProjectPage(project);
  return (
    <li>
      <div className="entry-meta">
        <a className="project-title" href={ownPage ? `/projects/${slug}` : repo}>{title}</a>
        {status === "active" && <span className="badge kind badge-active">{status}</span>}
        {ownPage
          ? <a className="meta-link" href={repo} aria-label={`GitHub repository for ${title}`}><Icon name="github" />GitHub</a>
          : <span className="meta-link"><Icon name="github" />GitHub</span>}
      </div>
      <p className="muted">{summary}</p>
    </li>
  );
}

const nameList = (names: string[]) =>
  new Intl.ListFormat("en", { type: "conjunction" }).format([...new Set(names)]);

function upstreamSummary() {
  const issues = upstream.filter(({ kind }) => kind === "issue");
  const projects = nameList(issues.map(({ project }) => project));
  const confirmed = issues.filter(({ state }) => state !== "reported").length;
  const verified = issues.filter(({ fixVerified }) => fixVerified).length;
  const mergedPrs = upstream.filter(({ kind, state }) => kind === "pr" && state === "merged");
  const merged = mergedPrs.length;
  const parts = [`${issues.length} issues reported to ${projects}`];
  if (confirmed) parts.push(`${confirmed} confirmed by a maintainer`);
  if (verified) parts.push(`${verified} ${verified === 1 ? "fix" : "fixes"} verified on a real broker`);
  if (merged) {
    const where = nameList(mergedPrs.map(({ project }) => project));
    parts.push(`${merged} merged PR${merged > 1 ? "s" : ""} to ${where}`);
  }
  return `${parts.join(" · ")}.`;
}

export function ProjectGroups({ heading: Heading }: { heading: "h2" | "h3" }) {
  const projects = getProjects();
  const active = projects.filter(({ status }) => status === "active");
  const earlier = projects.filter(({ status }) => status === "paused" || status === "archived");

  return (
    <div className="project-groups">
      <ul className="featured-projects" role="list">
        {active.map((project) => <ProjectRow key={project.slug} project={project} />)}
        <li>
          <div className="entry-meta">
            <a className="project-title" href="/findings#upstream">Upstream contributions</a>
          </div>
          <p className="muted">{upstreamSummary()}</p>
          <p className="muted"><small>Checked <time dateTime={upstreamCheckedAt}>{checkedDate}</time></small></p>
        </li>
      </ul>
      {earlier.length > 0 && (
        <>
          <Heading className="earlier-projects-heading">Earlier experiments</Heading>
          <ul className="earlier-projects" role="list">
            {earlier.map((project) => <ProjectRow key={project.slug} project={project} />)}
          </ul>
        </>
      )}
    </div>
  );
}
