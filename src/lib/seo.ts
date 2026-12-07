import type { Metadata } from "next";
import { siteName, siteTitle, siteUrl } from "@/data/site";

export const siteHref = (path: string) => new URL(path, siteUrl).href;
export const personId = siteHref("/#person");
export const authorUrl = siteHref("/cv");

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  article?: { date: string; tags: string[] },
): Metadata {
  const url = siteHref(path);
  const openGraph = { title, description, url, siteName };
  // Child pages with their own Open Graph metadata don't inherit the root image.
  // The homepage and posts can still use their colocated Next.js image routes.
  const defaultImages = path === "/" ? {} : {
    images: [{ url: siteHref("/opengraph-image"), alt: `${siteName} — ${siteTitle}` }],
  };

  return {
    title,
    description,
    alternates: { canonical: url, types: { "application/rss+xml": siteHref("/feed.xml") } },
    openGraph: article
      ? { ...openGraph, type: "article", publishedTime: article.date, tags: article.tags }
      : { ...openGraph, ...defaultImages, type: "website" },
  };
}
