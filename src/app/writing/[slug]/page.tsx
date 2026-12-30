import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FailureReplay } from "@/components/failure-replay";
import { EvidenceLinks, FindingOutcome, OutcomeBadge } from "@/components/finding-card";
import { JsonLd } from "@/components/json-ld";
import { MarkdownBody } from "@/components/markdown-body";
import { WithOnThisPage } from "@/components/on-this-page";
import { PostList, TagLinks } from "@/components/post-list";
import { siteName } from "@/data/site";
import { formatLabels } from "@/data/taxonomy";
import { formatDate } from "@/lib/dates";
import { getAllPosts, getPost, getProjects, getRelatedPosts, renderMarkdown } from "@/lib/posts";
import { authorUrl, pageMetadata, personId, siteHref } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getAllPosts().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { title, summary, date, slug, tags } = post;
  return pageMetadata(`/writing/${slug}`, title, summary, { date, tags });
}

export default async function PostPage({ params }: PageProps<"/writing/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const body = await renderMarkdown(post.content);
  const related = getRelatedPosts(post);
  const project = post.project && getProjects().find(({ slug }) => slug === post.project);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    url: siteHref(`/writing/${post.slug}`),
    keywords: post.tags.join(", "),
    author: { "@type": "Person", "@id": personId, name: siteName, url: authorUrl },
  };

  return (
    <article className="entry">
      <JsonLd data={articleJsonLd} />
      <header className="entry-header">
        <p className="back-link"><a href="/writing">← Writing</a></p>
        <div className="entry-meta">
          <a className="metadata" href="/cv" rel="author">{siteName}</a>
          <time className="metadata" dateTime={post.date}>{formatDate(post.date)}</time>
          <a className="metadata" href={`/writing/format/${post.format}`}>{formatLabels[post.format]}</a>
          {post.format === "finding" && <><OutcomeBadge outcome={post.outcome} /><FindingOutcome finding={post} /></>}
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
      <WithOnThisPage html={body}>
        <MarkdownBody key={post.slug} html={body} />
        <EvidenceLinks links={post.links} />
        {related.length > 0 && (
          <section className="read-next">
            <h2>Read next</h2>
            <PostList posts={related} compact />
          </section>
        )}
      </WithOnThisPage>
    </article>
  );
}
