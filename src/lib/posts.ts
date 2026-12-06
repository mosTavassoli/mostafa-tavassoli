import { remark } from "remark";
import gfm from "remark-gfm";
import html from "remark-html";
import { listPostFiles, listProjectFiles, readPostFile, readProjectFile } from "./content-source.mjs";

export type PostSummary = ReturnType<typeof readPostFile>["metadata"] & { slug: string };
export type Finding = Extract<PostSummary, { format: "finding" }>;

export function getAllPosts(): PostSummary[] {
  return listPostFiles()
    .map(readPostFile)
    .map(({ slug, metadata }) => ({ slug, ...metadata }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getPost(slug: string) {
  const file = `${slug}.md`;
  if (!listPostFiles().includes(file)) return null;
  const { metadata, content } = readPostFile(file);
  return { slug, ...metadata, content };
}

export function getProjects() {
  return listProjectFiles()
    .map(readProjectFile)
    .map(({ slug, metadata }) => ({ slug, ...metadata }))
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export async function renderMarkdown(content: string) {
  const safeHtml = (await remark().use(gfm).use(html).process(content)).toString();
  // Wrap sanitized tables without changing their native semantics.
  return safeHtml.replace(/<table>[\s\S]*?<\/table>/g,
    (table) => `<div class="article-table-scroll" role="region" aria-label="Table" tabindex="0">${table}</div>`);
}
