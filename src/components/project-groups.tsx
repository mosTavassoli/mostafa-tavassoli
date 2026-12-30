import { formatDate } from "@/lib/dates";
import { getProjects, hasProjectPage } from "@/lib/posts";
import { factsCheckedAt, getRelease, upstream } from "@/lib/upstream";
import { Icon } from "@/components/icons";
import "./project-groups.css";

type Project = ReturnType<typeof getProjects>[number];

function ProjectRow({ project }: { project: Project }) {
  const { slug, title, status, summary, repo } = project;
  const ownPage = hasProjectPage(project);
  const release = status === "active" ? getRelease(repo) : undefined;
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
      {release && <p className="muted project-release">Latest: <a href={release.url}>{release.version}</a>, {formatDate(release.date)}</p>}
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
      </ul>
      <Heading className="project-group-heading">Open-source contributions</Heading>
      <p className="muted upstream-summary">{upstreamSummary()}</p>
      <p className="muted upstream-summary"><a href="/findings#upstream">All upstream reports</a>{factsCheckedAt && <> · <small>checked <time dateTime={factsCheckedAt}>{formatDate(factsCheckedAt)}</time></small></>}</p>
      {earlier.length > 0 && (
        <>
          <Heading className="project-group-heading">Earlier experiments</Heading>
          <ul className="earlier-projects" role="list">
            {earlier.map((project) => <ProjectRow key={project.slug} project={project} />)}
          </ul>
        </>
      )}
    </div>
  );
}
