import { siteDescription, siteName, siteUrl } from "@/data/site";
import { getAllPosts } from "@/lib/posts";

export const dynamic = "force-static";

const xmlEscapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const escapeXml = (text: string) => text.replace(/[&<>"']/g, (character) => xmlEscapes[character]);

export function GET() {
  const posts = getAllPosts();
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
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(siteDescription)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(new URL("/feed.xml", siteUrl).href)}" rel="self" type="application/rss+xml" />
    ${items.join("\n    ")}
  </channel>
</rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
