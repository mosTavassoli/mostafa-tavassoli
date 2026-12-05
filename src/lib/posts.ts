import { remark } from "remark";
import html from "remark-html";
import { listNoteFiles, readNoteFile } from "./note-source.mjs";

export type NoteSummary = ReturnType<typeof readNoteFile>["metadata"] & { slug: string };
export type Finding = Extract<NoteSummary, { kind: "finding" }>;

export function getAllPosts(): NoteSummary[] {
  return listNoteFiles()
    .map(readNoteFile)
    .map(({ slug, metadata }) => ({ slug, ...metadata }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export async function getPost(slug: string) {
  const file = `${slug}.md`;
  if (!listNoteFiles().includes(file)) return null;
  const { metadata, content } = readNoteFile(file);
  const processed = await remark().use(html).process(content);
  return { slug, ...metadata, contentHtml: processed.toString() };
}
