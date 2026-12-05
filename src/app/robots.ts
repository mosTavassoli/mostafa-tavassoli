import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";

// Open to all crawlers, including AI search, and points them to the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
