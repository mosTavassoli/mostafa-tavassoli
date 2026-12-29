import { MarkdownBody } from "@/components/markdown-body";
import { WithOnThisPage } from "@/components/on-this-page";
import { siteName } from "@/data/site";
import { readNow } from "@/lib/content-source.mjs";
import { nowLists } from "@/lib/now-lists";
import { renderMarkdown } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/now", "Now", `Current engineering work, open-source projects, and writing from ${siteName}.`,
);

export default async function NowPage() {
  const { content, updated } = readNow();
  const body = await renderMarkdown(content.replace(/^Updated: .*$/m, ""))
    + await renderMarkdown(nowLists(), { liveStates: false });
  const updatedLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(updated));
  return (
    <article className="entry now-page">
      <h1>Now</h1>
      <p className="metadata entry-detail">Updated <time dateTime={updated}>{updatedLabel}</time></p>
      <WithOnThisPage html={body}><MarkdownBody html={body} /></WithOnThisPage>
    </article>
  );
}
