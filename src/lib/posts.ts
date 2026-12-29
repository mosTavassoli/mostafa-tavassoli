import { remark } from "remark";
import gfm from "remark-gfm";
import html from "remark-html";
import { defaultSchema } from "hast-util-sanitize";
import type { Code, Root, RootContent } from "mdast";
import { bundledLanguagesInfo, codeToTokensWithThemes, type BundledLanguage } from "shiki";
import { listPostFiles, listProjectFiles, readPostFile, readProjectFile } from "./content-source.mjs";
import { getThread } from "./upstream";
import { readMermaidFigures } from "./mermaid-figures.mjs";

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

/** Up to three posts to read next: same series first, then same project, then shared topics; newer posts win ties. */
export function getRelatedPosts(post: PostSummary) {
  const score = (other: PostSummary) =>
    (post.series && other.series === post.series ? 4 : 0)
    + (post.project && other.project === post.project ? 2 : 0)
    + other.tags.filter((tag) => post.tags.includes(tag)).length;
  return getAllPosts()
    .filter((other) => other.slug !== post.slug && other.format !== "log" && score(other) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
}

/** The h2 sections of rendered Markdown; labels are safe HTML with inner tags removed. */
export function getHeadings(html: string) {
  return [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)]
    .map(([, id, inner]) => ({ id, label: inner.replace(/<[^>]+>/g, "") }));
}

export function getProjects() {
  return listProjectFiles()
    .map(readProjectFile)
    .map(({ slug, metadata, content }) => ({ slug, ...metadata, content }))
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

/** A project page is worth visiting once it has its own text or posts; until then, link to the repository. */
export function hasProjectPage({ slug, content }: ReturnType<typeof getProjects>[number]) {
  return content.trim() !== "" || getAllPosts().some((post) => post.project === slug);
}

const languages = new Map(bundledLanguagesInfo.flatMap(({ id, name, aliases }) =>
  [id, ...(aliases ?? [])].map((tag) =>
    [tag, { id: id as BundledLanguage, name: tag === "bash" ? "Bash" : name }] as const)));
const codeThemes = { light: "github-light-high-contrast", dark: "github-dark-default" } as const;

const markdownSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "aside", "figure", "figcaption"],
  attributes: {
    ...defaultSchema.attributes,
    aside: [["className", "article-pattern"], ["ariaLabel", "Pattern"]],
    details: [["className", "article-mermaid-source"]],
    figure: [["className", "article-mermaid-figure"]],
    div: [...(defaultSchema.attributes?.div ?? []), ["className", "article-code", "article-code-header"]],
    span: [...(defaultSchema.attributes?.span ?? []), ["style", /^color:light-dark\(#[\da-f]{6},#[\da-f]{6}\)$/i]],
  },
} satisfies typeof defaultSchema;

/** Set liveStates to false where the text already says what is open or merged. */
export async function renderMarkdown(content: string, { liveStates = true } = {}) {
  let figures: ReturnType<typeof readMermaidFigures>;
  const highlights = new WeakMap<Code, Awaited<ReturnType<typeof codeToTokensWithThemes>>>();
  const text = (value: string) => ({ type: "text" as const, value });
  async function highlightCode(node: Root | RootContent): Promise<void> {
    if (node.type === "code") {
      const language = languages.get(node.lang?.toLowerCase() ?? "");
      if (language) highlights.set(node, await codeToTokensWithThemes(node.value, { lang: language.id, themes: codeThemes }));
    } else if ("children" in node) {
      await Promise.all(node.children.map(highlightCode));
    }
  }
  function renderCode(node: Code) {
    const lang = node.lang?.toLowerCase() ?? "";
    const language = languages.get(lang);
    const highlight = highlights.get(node);
    const children = highlight ? highlight.flatMap((line, index) => [
      ...(index ? [text("\n")] : []),
      ...line.map(({ content, variants: { light, dark } }) => light.color && dark.color
        // light-dark() follows the page's color-scheme; older browsers fall back to plain text color.
        ? { type: "element" as const, tagName: "span", properties: { style: `color:light-dark(${light.color},${dark.color})` }, children: [text(content)] }
        : text(content)),
    ]) : [text(node.value)];
    return {
      type: "element" as const, tagName: "div", properties: { className: ["article-code"] }, children: [
        { type: "element" as const, tagName: "div", properties: { className: ["article-code-header"] }, children: [text(language?.name ?? (lang === "mermaid" ? "Mermaid" : "Text"))] },
        { type: "element" as const, tagName: "pre", properties: {}, children: [
          { type: "element" as const, tagName: "code", properties: {}, children },
        ] },
      ],
    };
  }
  const safeHtml = (await remark().use(gfm).use(() => async (tree: Root) => {
    figures = readMermaidFigures(tree);
    const captions = new Set([...figures.values()].map(({ caption }) => caption));
    tree.children = tree.children.filter((node) => node.type !== "paragraph" || !captions.has(node));
    await Promise.all([highlightCode(tree), ...[...figures.values()].map(({ code }) => highlightCode(code))]);
  }).use(html, {
    sanitize: markdownSchema,
    handlers: {
      blockquote(state, node) {
        const paragraph = node.children[0];
        const label = paragraph?.type === "paragraph" ? paragraph.children[0] : undefined;
        const pattern = label?.type === "strong" && label.children.length === 1
          && label.children[0]?.type === "text" && label.children[0].value === "Pattern:";
        return {
          type: "element",
          tagName: pattern ? "aside" : "blockquote",
          properties: pattern ? { className: ["article-pattern"], ariaLabel: "Pattern" } : {},
          children: state.wrap(state.all(node), true),
        };
      },
      paragraph(state, node) {
        const figure = figures.get(node);
        if (!figure) {
          const result = { type: "element" as const, tagName: "p", properties: {}, children: state.all(node) };
          state.patch(node, result);
          return state.applyData(node, result);
        }
        return [
          {
            type: "element", tagName: "figure", properties: { className: ["article-mermaid-figure"] }, children: [
              { type: "element", tagName: "img", properties: { src: figure.image.url, alt: figure.image.alt ?? "" }, children: [] },
              ...(figure.caption ? [{
                type: "element" as const, tagName: "figcaption", properties: {}, children: state.all(figure.caption),
              }] : []),
            ],
          },
          {
            type: "element", tagName: "details", properties: { className: ["article-mermaid-source"] }, children: [
              { type: "element", tagName: "summary", properties: {}, children: [text("View Mermaid source")] },
              renderCode(figure.code),
            ],
          },
        ];
      },
      code: (_, node) => renderCode(node),
    },
  }).process(content)).toString();
  // Section links need stable ids; repeated headings get a number.
  const usedIds = new Map<string, number>();
  const headingId = (inner: string) => {
    const slug = inner.replace(/<[^>]+>|&[^;\s]+;/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    const count = (usedIds.get(slug) ?? 0) + 1;
    usedIds.set(slug, count);
    return count === 1 ? slug : `${slug}-${count}`;
  };
  // Code blocks can scroll sideways, so keyboard users need to be able to focus them.
  // Wrap sanitized tables without changing their native semantics.
  return safeHtml.replaceAll("<pre>", '<pre tabindex="0">').replace(/<table>[\s\S]*?<\/table>/g,
    (table) => `<div class="article-table-scroll" role="region" aria-label="Table" tabindex="0">${table}</div>`)
    .replace(/<h2>([\s\S]*?)<\/h2>/g, (_heading, inner) => `<h2 id="${headingId(inner)}">${inner}</h2>`)
    // Show the live state beside the last mention of each tracked GitHub issue or pull request.
    .replace(/<a href="(https:\/\/github\.com\/[^"#?]+)">[\s\S]*?<\/a>/g, (link, url, offset, all: string) => {
      const thread = liveStates ? getThread(url) : undefined;
      if (!thread || all.includes(`<a href="${url}">`, offset + link.length)) return link;
      return `${link} <span class="live-state">${thread.state}</span>`;
    })
    // Diagrams have a light version; CSS shows the one that matches the page.
    .replace(/<img\b[^>]*\bsrc="\/diagrams\/[a-z0-9-]+\.svg"[^>]*>/g, (img) =>
      img.replace("<img", '<img class="dark-only"')
      + img.replace("<img", '<img class="light-only"').replace('src="/diagrams/', 'src="/diagrams-light/'));
}
