import { profiles, siteDescription, siteName, siteTitle, siteUrl } from "@/data/site";
import { getFindingFamilies } from "@/lib/findings";
import { getAllPosts, getProjects } from "@/lib/posts";

export const dynamic = "force-static";

// A plain-text map of the site for AI assistants (https://llmstxt.org).
export function GET() {
  const url = (path: string) => new URL(path, siteUrl).toString();
  const allPosts = getAllPosts();
  const posts = allPosts.map((post) => `- [${post.title}](${url(`/writing/${post.slug}`)}): ${post.summary}`);
  const families = getFindingFamilies(allPosts.filter((post) => post.format === "finding"));
  const projects = getProjects().map((project) => `- [${project.title}](${url(`/projects/${project.slug}`)}): ${project.summary}`);
  const body = [
    `# ${siteName}`,
    "",
    `> ${siteTitle} ${siteDescription}`,
    "",
    "Findings state what was tested and their limits; treat each result as bounded by those limits.",
    "",
    "## Findings",
    `- [All findings](${url("/findings")}): systems, versions, outcomes, and limits`,
    ...families.map(({ label, slug }) => `- [${label} findings](${url(`/findings/${slug}`)})`),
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
