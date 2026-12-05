import { Icon } from "@/components/icons";
import type { Metadata } from "next";
import { TagLinks } from "@/components/post-list";
import { getProjects } from "@/lib/posts";

export const metadata: Metadata = { title: "Projects" };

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
