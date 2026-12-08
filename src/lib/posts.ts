import { remark } from "remark";
import gfm from "remark-gfm";
import html from "remark-html";
import { defaultSchema } from "hast-util-sanitize";
import type { Code, Root, RootContent } from "mdast";
import { bundledLanguagesInfo, codeToTokens, type BundledLanguage } from "shiki";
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

const languages = new Map(bundledLanguagesInfo.flatMap(({ id, name, aliases }) =>
  [id, ...(aliases ?? [])].map((tag) =>
    [tag, { id: id as BundledLanguage, name: tag === "bash" ? "Bash" : name }] as const)));
const codeTheme = "github-dark-default";

const markdownSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    div: [...(defaultSchema.attributes?.div ?? []), ["className", "article-code", "article-code-header"]],
    span: [...(defaultSchema.attributes?.span ?? []), ["style", /^color:#[\da-f]{6}$/i]],
  },
} satisfies typeof defaultSchema;

export async function renderMarkdown(content: string) {
  const highlights = new WeakMap<Code, Awaited<ReturnType<typeof codeToTokens>>>();
  const text = (value: string) => ({ type: "text" as const, value });
  async function highlightCode(node: Root | RootContent): Promise<void> {
    if (node.type === "code") {
      const language = languages.get(node.lang?.toLowerCase() ?? "");
      if (language) highlights.set(node, await codeToTokens(node.value, { lang: language.id, theme: codeTheme }));
    } else if ("children" in node) {
      await Promise.all(node.children.map(highlightCode));
    }
  }
  const safeHtml = (await remark().use(gfm).use(() => (tree: Root) => highlightCode(tree)).use(html, {
    sanitize: markdownSchema,
    handlers: {
      code(_, node) {
        const language = languages.get(node.lang?.toLowerCase() ?? "");
        const highlight = highlights.get(node);
        const children = highlight ? highlight.tokens.flatMap((line, index) => [
          ...(index ? [text("\n")] : []),
          ...line.map(({ content, color }) => color && color.toLowerCase() !== highlight.fg?.toLowerCase()
            ? { type: "element" as const, tagName: "span", properties: { style: `color:${color}` }, children: [text(content)] }
            : text(content)),
        ]) : [text(node.value)];
        return {
          type: "element", tagName: "div", properties: { className: ["article-code"] }, children: [
            { type: "element", tagName: "div", properties: { className: ["article-code-header"] }, children: [text(language?.name ?? "Text")] },
            { type: "element", tagName: "pre", properties: {}, children: [
              { type: "element", tagName: "code", properties: {}, children },
            ] },
          ],
        };
      },
    },
  }).process(content)).toString();
  // Wrap sanitized tables without changing their native semantics.
  return safeHtml.replace(/<table>[\s\S]*?<\/table>/g,
    (table) => `<div class="article-table-scroll" role="region" aria-label="Table" tabindex="0">${table}</div>`);
}
