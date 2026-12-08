import { MarkdownBody } from "@/components/markdown-body";
import { siteName } from "@/data/site";
import { readNow } from "@/lib/content-source.mjs";
import { renderMarkdown } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/now", "Now", `Current engineering work, open-source projects, and writing from ${siteName}.`,
);

export default async function NowPage() {
  const body = await renderMarkdown(readNow().content);
  return (
    <article className="entry">
      <h1>Now</h1>
      <MarkdownBody html={body} />
    </article>
  );
}
