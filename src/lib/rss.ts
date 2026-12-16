import { siteDescription, siteName, siteUrl } from "@/data/site";
import type { PostSummary } from "@/lib/posts";

const xmlEscapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const escapeXml = (text: string) => text.replace(/[&<>"']/g, (character) => xmlEscapes[character]);

export function rssResponse(posts: PostSummary[], topic?: { slug: string; label: string }) {
  const topicPath = topic ? `/writing/tag/${topic.slug}` : "";
  const title = topic ? `${siteName} — ${topic.label}` : siteName;
  const link = topic ? new URL(topicPath, siteUrl).href : siteUrl;
  const description = topic ? `Technical writing by ${siteName} on ${topic.label}.` : siteDescription;
  const items = posts.map((post) => {
    const url = escapeXml(new URL(`/writing/${post.slug}`, siteUrl).href);
    return `<item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.summary)}</description>
      ${post.tags.map((tag) => `<category>${escapeXml(tag)}</category>`).join("")}
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(new URL(`${topicPath}/feed.xml`, siteUrl).href)}" rel="self" type="application/rss+xml" />
    ${items.join("\n    ")}
  </channel>
</rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
