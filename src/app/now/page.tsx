import type { Metadata } from "next";
import { readNow } from "@/lib/content-source.mjs";
import { renderMarkdown } from "@/lib/posts";

export const metadata: Metadata = { title: "Now" };

export default async function NowPage() {
  const body = await renderMarkdown(readNow().content);
  return (
    <article className="entry">
      <h1>Now</h1>
      <div className="article-body" dangerouslySetInnerHTML={{ __html: body }} />
    </article>
  );
}
