import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";
import { getAllPosts, getProjects } from "@/lib/posts";

// Every public page, so search engines find new posts without waiting for links.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const latest = posts[0]?.date;
  const page = (path: string, lastModified?: string) => ({ url: new URL(path, siteUrl).toString(), lastModified });
  return [
    page("/", latest),
    page("/writing", latest),
    page("/projects"),
    page("/now"),
    page("/cv"),
    ...posts.map((post) => page(`/writing/${post.slug}`, post.date)),
    ...getProjects().map((project) => page(`/projects/${project.slug}`)),
  ];
}
