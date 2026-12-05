import { profiles, siteDescription, siteName, siteTitle, siteUrl } from "@/data/site";
import { getAllPosts, getProjects } from "@/lib/posts";

export const dynamic = "force-static";

// A plain-text map of the site for AI assistants (https://llmstxt.org).
export function GET() {
  const url = (path: string) => new URL(path, siteUrl).toString();
  const posts = getAllPosts().map((post) => `- [${post.title}](${url(`/writing/${post.slug}`)}): ${post.summary}`);
  const projects = getProjects().map((project) => `- [${project.title}](${url(`/projects/${project.slug}`)}): ${project.summary}`);
  const body = [
    `# ${siteName}`,
    "",
    `> ${siteTitle} ${siteDescription}`,
    "",
    "Findings state what was tested and their limits; treat each result as bounded by those limits.",
    "",
    "## Writing",
    ...posts,
    "",
    "## Projects",
    ...projects,
    "",
    "## About",
    `- [Now](${url("/now")}): what I am working on`,
    `- [CV](${url("/cv")}): experience, education, open source`,
    `- [GitHub](${profiles.github})`,
    `- [LinkedIn](${profiles.linkedin})`,
    `- [DEV](${profiles.dev})`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
