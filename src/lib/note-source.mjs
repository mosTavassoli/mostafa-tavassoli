import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

/** @typedef {{label: string, url: string}} EvidenceLink */
/** @typedef {"reproduced" | "not-reproduced" | "inconclusive"} Outcome */
/** @typedef {{title: string, date: string, summary: string, links: EvidenceLink[]}} Common */
/** @typedef {Common & ({kind: "essay"} | {kind: "finding", outcome: Outcome, limits: string, featured?: boolean, failureLine?: string})} FrontMatter */

export const notesDirectory = join(process.cwd(), "content", "notes");
const allowed = new Set(["title", "date", "kind", "summary", "links", "outcome", "limits", "featured", "failureLine"]);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const outcomes = ["reproduced", "not-reproduced", "inconclusive"];

/** @param {unknown} value @returns {value is string} */
function hasText(value) {
  return typeof value === "string" && value.trim().length > 0 && !/[\r\n]/.test(value.trim());
}

/** @param {unknown} value */
function isHttpUrl(value) {
  if (!hasText(value) || !/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function listNoteFiles() {
  return readdirSync(notesDirectory).filter((file) => file.endsWith(".md"));
}

/** @param {string} fileName */
export function readNoteFile(fileName) {
  const slug = fileName.slice(0, -3);
  const fail = (/** @type {string} */ message) => { throw new Error(`${fileName}: ${message}`); };
  if (!fileName.endsWith(".md") || !slugPattern.test(slug)) fail("expected a lowercase kebab-case Markdown filename");
  const { data, content } = matter(readFileSync(join(notesDirectory, fileName), "utf8"));
  for (const key of Object.keys(data)) {
    if (!allowed.has(key)) fail(`unknown field ${key}`);
  }
  if (!hasText(data.title) || !data.title.trim().endsWith("?")) fail("title must be a question");
  if (!hasText(data.summary) || !/[.!?]$/.test(data.summary.trim()) || /[.!?]\s+/.test(data.summary.trim())) {
    fail("summary must be one sentence");
  }
  const timestamp = new Date(data.date);
  if (typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)
      || Number.isNaN(timestamp.getTime()) || timestamp.toISOString().slice(0, 10) !== data.date) {
    fail("date must be a valid quoted YYYY-MM-DD");
  }
  if (!Array.isArray(data.links) || !data.links.every((link) =>
    link && typeof link === "object" && Object.keys(link).length === 2
    && hasText(link.label) && isHttpUrl(link.url))) {
    fail("links must be a list of {label, url} with absolute HTTP(S) URLs");
  }
  if (data.kind !== "finding" && data.kind !== "essay") fail("kind must be finding or essay");
  if ("featured" in data && typeof data.featured !== "boolean") fail("featured must be a boolean");
  if (data.kind === "finding") {
    if (!outcomes.includes(data.outcome)) fail("outcome must be reproduced, not-reproduced, or inconclusive");
    if (!hasText(data.limits)) fail("limits are required for findings");
  } else if ("outcome" in data || "limits" in data || data.featured === true) {
    fail("outcome, limits and featured: true are only for findings");
  }
  if ("failureLine" in data && (data.outcome !== "reproduced" || !hasText(data.failureLine))) {
    fail("failureLine must be nonempty and describe a reproduced failure");
  }
  if (!content.trim()) fail("Markdown body is required");
  return { slug, content, metadata: /** @type {FrontMatter} */ (data) };
}
