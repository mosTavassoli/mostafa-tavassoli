import { Icon } from "@/components/icons";
import { TagLinks } from "@/components/post-list";
import { siteName } from "@/data/site";
import { getProjects } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/projects", "Projects",
  `Open-source projects by ${siteName} for testing Kafka consumers, distributed systems, and AI agents under failure.`,
);

export default function ProjectsPage() {
  return (
    <section className="notes-index">
      <h1>Projects</h1>
      <ul className="note-list">
        {getProjects().map(({ slug, title, summary, status, tags, repo }) => (
          <li key={slug}>
            <h2><a href={`/projects/${slug}`}>{title}</a></h2>
            <p>{summary}</p>
            <div className="entry-meta">
              <span className="badge kind">{status}</span>
              <a className="meta-link" href={repo}><Icon name="github" />GitHub</a>
            </div>
            <TagLinks tags={tags} />
          </li>
        ))}
      </ul>
    </section>
  );
}
