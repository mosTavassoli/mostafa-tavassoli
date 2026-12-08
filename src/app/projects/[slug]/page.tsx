import { Icon } from "@/components/icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostList, TagLinks } from "@/components/post-list";
import { getAllPosts, getProjects } from "@/lib/posts";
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
  return (
    <article className="entry">
      <header className="entry-header">
        <p className="back-link"><a href="/projects">← Projects</a></p>
        <h1>{project.title}</h1>
        <p className="lede">{project.summary}</p>
        <div className="entry-meta entry-detail">
          {project.status === "active" && <span className="badge kind">{project.status}</span>}
          <a className="meta-link" href={project.repo}><Icon name="github" />GitHub</a>
        </div>
        <TagLinks tags={project.tags} />
      </header>
      <section className="related-posts">
        <h2>Posts about {project.title}</h2>
        <PostList posts={getAllPosts().filter((post) => post.project === project.slug)} />
      </section>
    </article>
  );
}
