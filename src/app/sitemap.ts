import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";
import { getFindingFamilies, matchesFindingFamily } from "@/lib/findings";
import { getAllPosts, getProjects } from "@/lib/posts";

// Primary content pages; writing tag and format filters are linked from the writing index.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const findings = posts.filter((post) => post.format === "finding");
  const latest = posts[0]?.date;
  const page = (path: string, lastModified?: string) => ({ url: new URL(path, siteUrl).toString(), lastModified });
  return [
    page("/", latest),
    page("/writing", latest),
    page("/findings", findings[0]?.date),
    ...getFindingFamilies(findings).map((family) =>
      page(`/findings/${family.slug}`, findings.find((finding) => matchesFindingFamily(finding, family))?.date)),
    page("/projects"),
    page("/now"),
    page("/cv"),
    ...posts.map((post) => page(`/writing/${post.slug}`, post.date)),
    ...getProjects().map((project) => page(`/projects/${project.slug}`)),
  ];
}
