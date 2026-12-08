import { readFileSync } from "node:fs";
import { join } from "node:path";

/** @param {import("mdast").Root} tree */
export function readMermaidFigures(tree) {
  /** @type {Map<import("mdast").Paragraph, {
   *   image: import("mdast").Image,
   *   caption: import("mdast").Paragraph | undefined,
   *   code: import("mdast").Code
   * }>} */
  const figures = new Map();
  const placed = new Set();
  for (const [index, node] of tree.children.entries()) {
    if (node.type !== "paragraph" || node.children.length !== 1) continue;
    const [image] = node.children;
    if (image.type !== "image" || image.title !== "mermaid") continue;
    const name = /^\/diagrams\/([a-z0-9]+(?:-[a-z0-9]+)*)\.svg$/.exec(image.url)?.[1];
    if (!name) throw new Error(`Mermaid figure ${image.url}: expected /diagrams/<name>.svg.`);
    if (!image.alt?.trim()) throw new Error(`Mermaid figure ${image.url}: alt text is required.`);
    const file = `diagrams/${name}.mmd`;
    let value;
    try {
      value = readFileSync(join(process.cwd(), file), "utf8").replace(/\r\n?/g, "\n");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      throw new Error(`Mermaid figure ${image.url}: missing ${file}.`);
    }
    const next = tree.children[index + 1];
    const caption = next?.type === "paragraph" && next.children.length === 1
      && next.children[0].type === "emphasis" ? next : undefined;
    figures.set(node, { image, caption, code: { type: "code", lang: "mermaid", value } });
    placed.add(image);
  }

  /** @param {import("mdast").Nodes} node */
  function checkPlacement(node) {
    if (node.type === "image" && node.title === "mermaid" && !placed.has(node)) {
      throw new Error(`Mermaid figure ${node.url}: put the image on its own in a top-level paragraph.`);
    }
    if ("children" in node) node.children.forEach(checkPlacement);
  }
  checkPlacement(tree);
  return figures;
}
