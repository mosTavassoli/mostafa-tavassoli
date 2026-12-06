import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvidenceStrip } from "@/components/evidence-strip";
import { FailureReplay } from "@/components/failure-replay";
import { EvidenceLinks, OutcomeBadge, VerdictBadge } from "@/components/finding-card";
import { TagLinks } from "@/components/post-list";
import { siteName, siteUrl } from "@/data/site";
import { formatLabels } from "@/data/taxonomy";
import { getAllPosts, getPost, getProjects, renderMarkdown } from "@/lib/posts";

export const dynamicParams = false;
export const generateStaticParams = () => getAllPosts().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { title, summary, date, slug, tags } = post;
  return {
    title, description: summary,
    alternates: { canonical: `/writing/${slug}` },
    openGraph: {
      type: "article", title, description: summary, publishedTime: date,
      siteName, url: new URL(`/writing/${slug}`, siteUrl), tags,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/writing/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const body = await renderMarkdown(post.content);
  const project = post.project && getProjects().find(({ slug }) => slug === post.project);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    url: new URL(`/writing/${post.slug}`, siteUrl).toString(),
    keywords: post.tags.join(", "),
    author: { "@id": `${siteUrl}/#person` },
  };

  return (
    <article className="entry">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <header className="entry-header">
        <p className="back-link"><a href="/writing">← Writing</a></p>
        <div className="entry-meta">
          <time className="metadata" dateTime={post.date}>{post.date}</time>
          <a className="metadata" href={`/writing/format/${post.format}`}>{formatLabels[post.format]}</a>
          {post.format === "finding" && <><OutcomeBadge outcome={post.outcome} /><VerdictBadge verdict={post.verdict} /></>}
        </div>
        <h1>
          {post.title}
          {post.format === "finding" && post.failureLine && <> <span className="failure-line">{post.failureLine}</span></>}
        </h1>
        <p className="lede">{post.summary}</p>
        {post.series && <p className="metadata entry-detail">Series: {post.series}</p>}
        {project && <p className="metadata entry-detail">Project: <a href={`/projects/${project.slug}`}>{project.title}</a></p>}
        <TagLinks tags={post.tags} />
      </header>
      {post.replay && <FailureReplay replay={post.replay} />}
      {!post.replay && post.format === "finding" && post.outcome === "reproduced" && <EvidenceStrip verdict={post.verdict} />}
      <div className="article-body" dangerouslySetInnerHTML={{ __html: body }} />
      <EvidenceLinks links={post.links} />
    </article>
  );
}
