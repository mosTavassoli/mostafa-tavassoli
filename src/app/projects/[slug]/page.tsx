import { Icon } from "@/components/icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarkdownBody } from "@/components/markdown-body";
import { PostList, TagLinks } from "@/components/post-list";
import { ProjectAside } from "@/components/project-aside";
import { getAllPosts, getProjects, renderMarkdown } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getProjects().map(({ slug }) => ({ slug }));

async function getProject(params: PageProps<"/projects/[slug]">["params"]) {
  const { slug } = await params;
  return getProjects().find((item) => item.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug, title, summary } = await getProject(params);
  return pageMetadata(`/projects/${slug}`, title, summary);
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = await getProject(params);
  const posts = getAllPosts().filter((post) => post.project === project.slug);
  const intro = project.content.trim() && await renderMarkdown(project.content);
  return (
    <article className="entry">
      <header className="entry-header">
        <p className="back-link"><a href="/projects">← Projects</a></p>
        <h1>{project.title}</h1>
        <p className="lede">{project.summary}</p>
        <div className="entry-meta entry-detail">
          {project.status === "active"
            ? <span className="badge kind badge-active">{project.status}</span>
            : <span className="badge kind">Earlier experiment</span>}
          <a className="meta-link" href={project.repo}><Icon name="github" />GitHub</a>
        </div>
        <TagLinks tags={project.tags} />
      </header>
      <div className="page-columns project-columns">
        {intro && <div className="page-main project-intro"><MarkdownBody html={intro} /></div>}
        <ProjectAside slug={project.slug} repo={project.repo} posts={posts} />
        {posts.length > 0 && (
          <section className="page-main related-posts" id="posts">
            <h2>Posts about {project.title}</h2>
            <PostList posts={posts} />
          </section>
        )}
      </div>
    </article>
  );
}
