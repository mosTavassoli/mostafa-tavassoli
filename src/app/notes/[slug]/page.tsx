import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvidenceStrip } from "@/components/evidence-strip";
import { EvidenceLinks, OutcomeBadge } from "@/components/finding-card";
import { getAllPosts, getPost } from "@/lib/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const note = getAllPosts().find((item) => item.slug === slug);
  if (!note) notFound();
  return { title: note.title, description: note.summary };
}

export default async function NotePage({ params }: PageProps<"/notes/[slug]">) {
  const note = await getPost((await params).slug);
  if (!note) notFound();

  return (
    <article className="entry">
      <header className="entry-header">
        <p className="back-link"><a href="/notes">← Field notes</a></p>
        <div className="entry-meta">
          <time className="metadata" dateTime={note.date}>{note.date}</time>
          <span className="metadata kind">{note.kind}</span>
          {note.kind === "finding" && <OutcomeBadge outcome={note.outcome} />}
        </div>
        <h1>
          {note.title}
          {note.kind === "finding" && note.failureLine && <> <span className="failure-line">{note.failureLine}</span></>}
        </h1>
        <p className="lede">{note.summary}</p>
      </header>
      {note.kind === "finding" && note.outcome === "reproduced" && <EvidenceStrip />}
      <div className="article-body" dangerouslySetInnerHTML={{ __html: note.contentHtml }} />
      <EvidenceLinks links={note.links} />
    </article>
  );
}
