import { remark } from "remark";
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
  return (await remark().use(html).process(content)).toString();
}
