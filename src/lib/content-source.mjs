import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import { formats, tags, verdictLabels } from "../data/taxonomy.ts";

/** @typedef {{label: string, url: string}} EvidenceLink */
/** @typedef {"reproduced" | "not-reproduced" | "inconclusive"} Outcome */
/** @typedef {keyof typeof verdictLabels} Verdict */
/** @typedef {typeof formats[number]} Format */
/** @typedef {typeof tags[number]} Tag */
/** @typedef {{id: string, label: string, icon: "service" | "postgresql" | "relay" | "apachekafka" | "consumer", kind: "process" | "database" | "broker", tables?: string[], topics?: string[]}} ReplayComponent */
/** @typedef {({ table: string, add: "row" } | { topic: string, add: "event" }) & {component: string}} ReplayEffect */
/** @typedef {"ok" | "fail" | "neutral"} ReplayTone */
/** @typedef {string | {text: string, tone?: ReplayTone}} ReplayStatus */
/** @typedef {{from?: string, to: string, kind: "move" | "crash" | "result", caption: string, reset?: boolean, status?: Record<string, ReplayStatus>, effects?: ReplayEffect[], outcomes?: {label: string, ok?: boolean}[]}} ReplayStep */
/** @typedef {{title: string, intro: string, question: string, options: string[], rounds: {setup: string, scenario: string, steps: [number, number], answer: string}[]}} ReplayGuess */
/** @typedef {{title: string, guess?: ReplayGuess, components: ReplayComponent[], scenarios: {name: string, steps: ReplayStep[]}[]}} FailureReplayData */
/** @typedef {{title: string, date: string, summary: string, links: EvidenceLink[], tags: Tag[], series?: string, project?: string, featured?: boolean, highlight?: boolean, highlightText?: string, replay?: FailureReplayData}} Common */
/** @typedef {{before: string, after: string, reproduce: string}} CaseFile */
/** @typedef {Common & ({format: Exclude<Format, "finding">} | {format: "finding", outcome: Outcome, outcomeText: string, outcomeHeld?: string, verdict: Verdict, limits: string, failureLine?: string, shortName?: string, system?: string, caseFile?: CaseFile})} PostData */
/** @typedef {{title: string, summary: string, status: "active" | "paused" | "archived" | "folded", repo: string, tags: Tag[], order: number}} ProjectData */

const root = join(process.cwd(), "content");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const dashboardFields = ["shortName", "system", "caseFile"];
const postFields = ["title", "date", "format", "summary", "tags", "series", "project", "featured", "highlight", "highlightText", "links", "outcome", "outcomeText", "outcomeHeld", "verdict", "limits", "failureLine", "replay", ...dashboardFields];
const projectFields = ["title", "summary", "status", "repo", "tags", "order"];

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0 && !/[\r\n]/.test(value.trim());
}

function isSingleLine(value) {
  return hasText(value) && value === value.trim();
}

function isHttpUrl(value) {
  if (!hasText(value) || !/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validTags(value) {
  return Array.isArray(value) && value.length > 0 && new Set(value).size === value.length
    && value.every((tag) => tags.includes(tag));
}

function hasFields(value, required, optional = []) {
  return value && typeof value === "object" && !Array.isArray(value)
    && required.every((key) => Object.hasOwn(value, key))
    && Object.keys(value).every((key) => required.includes(key) || optional.includes(key));
}

function validateGuess({ guess, scenarios }, fail) {
  if (!hasFields(guess, ["title", "intro", "question", "options", "rounds"])
    || ![guess.title, guess.intro, guess.question].every(isSingleLine)
    || !Array.isArray(guess.options) || guess.options.length < 2 || !guess.options.every(isSingleLine)
    || !Array.isArray(guess.rounds) || !guess.rounds.length) {
    fail("replay.guess requires a title, intro, question, at least two options, and rounds");
  }
  for (const [i, round] of guess.rounds.entries()) {
    const steps = scenarios.find(({ name }) => name === round?.scenario)?.steps;
    const [first, last] = Array.isArray(round?.steps) ? round.steps : [];
    if (!hasFields(round, ["setup", "scenario", "steps", "answer"]) || !isSingleLine(round.setup)
      || !guess.options.includes(round.answer) || !steps || round.steps.length !== 2
      || !Number.isInteger(first) || !Number.isInteger(last) || first < 1 || last < first || last > steps.length
      || steps[last - 1].kind !== "result") {
      fail(`replay.guess.rounds[${i}] requires a setup, an existing scenario, [first, last] steps ending in a result, and an answer from options`);
    }
  }
}

function validateReplay(replay, fail) {
  if (!hasFields(replay, ["title", "components", "scenarios"], ["guess"]) || !isSingleLine(replay.title)) {
    fail("replay must contain a nonempty single-line title, components, and scenarios");
  }
  const { components, scenarios } = replay;
  if (!Array.isArray(components) || !components.length) fail("replay.components must be a nonempty list");
  const byId = new Map();
  for (const [i, component] of components.entries()) {
    const path = `replay.components[${i}]`;
    if (!hasFields(component, ["id", "label", "icon", "kind"], ["tables", "topics"])
      || !isSingleLine(component.id) || !slugPattern.test(component.id) || byId.has(component.id)
      || !isSingleLine(component.label)
      || !["service", "postgresql", "relay", "apachekafka", "consumer"].includes(component.icon)
      || !["process", "database", "broker"].includes(component.kind)) {
      fail(`${path} requires a unique kebab-case id, label, supported icon, and kind (process/database/broker)`);
    }
    for (const [key, kind] of [["tables", "database"], ["topics", "broker"]]) {
      if (!Object.hasOwn(component, key)) continue;
      const stores = component[key];
      if (component.kind !== kind || !Array.isArray(stores) || !stores.length
        || !stores.every(isSingleLine) || new Set(stores).size !== stores.length) {
        fail(`${path}.${key} must list unique single-line names on a ${kind} component`);
      }
    }
    byId.set(component.id, component);
  }
  if (!Array.isArray(scenarios) || !scenarios.length) fail("replay.scenarios must be a nonempty list");
  const names = new Set();
  for (const [i, scenario] of scenarios.entries()) {
    const path = `replay.scenarios[${i}]`;
    if (!hasFields(scenario, ["name", "steps"]) || !isSingleLine(scenario.name) || names.has(scenario.name)) {
      fail(`${path} must have a unique single-line name and steps`);
    }
    names.add(scenario.name);
    if (!Array.isArray(scenario.steps) || !scenario.steps.length) fail(`${path}.steps must be a nonempty list`);
    for (const [j, step] of scenario.steps.entries()) {
      const stepPath = `${path}.steps[${j}]`;
      if (!hasFields(step, ["to", "kind", "caption"], ["from", "reset", "effects", "outcomes", "status"])
        || !isSingleLine(step.caption) || !byId.has(step.to)
        || !["move", "crash", "result"].includes(step.kind)
        || (Object.hasOwn(step, "from") && (step.kind !== "move" || !byId.has(step.from) || step.from === step.to))
        || (Object.hasOwn(step, "reset") && typeof step.reset !== "boolean")) {
        fail(`${stepPath} requires a component id as to, kind (move/crash/result), caption, and optionally from (for travel) or boolean reset`);
      }
      if (Object.hasOwn(step, "status")) {
        const status = step.status;
        if (!status || typeof status !== "object" || Array.isArray(status) || !Object.keys(status).length
          || !Object.entries(status).every(([id, value]) => byId.has(id)
            && (isSingleLine(value) || (hasFields(value, ["text"], ["tone"]) && isSingleLine(value.text)
              && (!Object.hasOwn(value, "tone") || ["ok", "fail", "neutral"].includes(value.tone)))))) {
          fail(`${stepPath}.status must map component ids to single-line text or {text, tone?} (ok/fail/neutral)`);
        }
      }
      if (Object.hasOwn(step, "effects")) {
        if (!Array.isArray(step.effects) || !step.effects.length || !step.effects.every((effect) => {
          if (hasFields(effect, ["component", "table", "add"])) {
            return effect.add === "row" && byId.get(effect.component)?.tables?.includes(effect.table);
          }
          if (hasFields(effect, ["component", "topic", "add"])) {
            return effect.add === "event" && byId.get(effect.component)?.topics?.includes(effect.topic);
          }
          return false;
        })) fail(`${stepPath}.effects must add a row or event to a declared component table or topic`);
      }
      if (Object.hasOwn(step, "outcomes") && (step.kind !== "result" || !Array.isArray(step.outcomes)
        || !step.outcomes.length || !step.outcomes.every((outcome) => hasFields(outcome, ["label"], ["ok"])
          && isSingleLine(outcome.label) && (!Object.hasOwn(outcome, "ok") || typeof outcome.ok === "boolean")))) {
        fail(`${stepPath}.outcomes must list nonempty labels and optional boolean ok on a result step`);
      }
    }
  }
}

function listFiles(directory) {
  return readdirSync(join(root, directory)).filter((file) => file.endsWith(".md"));
}

export const listPostFiles = () => listFiles("posts");
export const listProjectFiles = () => listFiles("projects");

function readDocument(directory, file, fields) {
  const slug = file.slice(0, -3);
  const fail = (message) => { throw new Error(`${directory}/${file}: ${message}`); };
  if (!file.endsWith(".md") || !slugPattern.test(slug)) fail("expected a lowercase kebab-case Markdown filename");
  const { data, content } = matter(readFileSync(join(root, directory, file), "utf8"));
  for (const key of Object.keys(data)) {
    if (!fields.includes(key)) fail(`unknown field ${key}`);
  }
  if (!hasText(data.title)) fail("title is required");
  if (!hasText(data.summary)) fail("summary is required");
  if (!validTags(data.tags)) fail("tags must be a nonempty list of unique taxonomy tags");
  return { slug, data, content, fail };
}

export function readProjectFile(file) {
  const { slug, data, content, fail } = readDocument("projects", file, projectFields);
  if (!["active", "paused", "archived", "folded"].includes(data.status)) fail("status must be active, paused, archived, or folded");
  if (!isHttpUrl(data.repo)) fail("repo must be an absolute HTTP(S) URL");
  if (!Number.isInteger(data.order) || data.order < 1) fail("order must be a positive integer");
  return { slug, content, metadata: /** @type {ProjectData} */ (data) };
}

export function readPostFile(file) {
  const { slug, data, content, fail } = readDocument("posts", file, postFields);
  if (!formats.includes(data.format)) fail("unknown post format");
  if (!isDate(data.date)) fail("date must be a valid quoted YYYY-MM-DD");
  // Ignore periods inside versions, but require one complete sentence.
  if (!/[.!?]$/.test(data.summary.trim()) || /[.!?]\s+/.test(data.summary.trim())) fail("summary must be one sentence");
  if (!Array.isArray(data.links) || !data.links.every((link) =>
    link && typeof link === "object" && Object.keys(link).length === 2
    && hasText(link.label) && isHttpUrl(link.url))) {
    fail("links must be a list of {label, url} with absolute HTTP(S) URLs");
  }
  if ("series" in data && !hasText(data.series)) fail("series must be a nonempty string");
  if ("featured" in data && typeof data.featured !== "boolean") fail("featured must be a boolean");
  if ("highlight" in data && typeof data.highlight !== "boolean") fail("highlight must be a boolean");
  if ("highlightText" in data && (data.highlight !== true || !isSingleLine(data.highlightText))) {
    fail("highlightText must be a nonempty single line on a highlighted post");
  }
  if ("project" in data && (!hasText(data.project) || !slugPattern.test(data.project)
    || !listProjectFiles().includes(`${data.project}.md`))) fail("project must reference an existing project slug");
  if ("replay" in data) {
    if (data.format !== "finding" && data.format !== "deep-dive") fail("replay is only for findings and deep dives");
    validateReplay(data.replay, fail);
    if ("guess" in data.replay) validateGuess(data.replay, fail);
  }
  if (data.format === "finding") {
    if (!["reproduced", "not-reproduced", "inconclusive"].includes(data.outcome)) fail("finding requires a valid outcome");
    if (!isSingleLine(data.outcomeText) || [...data.outcomeText].length > 45) {
      fail("finding requires outcomeText as a nonempty single line of at most 45 characters");
    }
    if ("outcomeHeld" in data && (!isSingleLine(data.outcomeHeld) || [...data.outcomeHeld].length > 45)) {
      fail("outcomeHeld must be a nonempty single line of at most 45 characters");
    }
    if (!Object.hasOwn(verdictLabels, data.verdict)) fail("finding requires a valid verdict");
    if (!hasText(data.limits)) fail("limits are required for findings");
    const hasActionHeading = remark().parse(content).children.some((node) =>
      node.type === "heading" && node.depth === 2 && node.children.length === 1
      && node.children[0].type === "text" && node.children[0].value === "What to do");
    if (!hasActionHeading) fail('finding requires a "## What to do" heading');
    if ("failureLine" in data && (data.verdict !== "failure-found" || !hasText(data.failureLine))) {
      fail("failureLine must be nonempty and describe a failure-found verdict");
    }
    for (const key of ["shortName", "system"]) {
      if (key in data && !isSingleLine(data[key])) fail(`${key} must be a nonempty single line`);
    }
    if ("caseFile" in data) {
      const { caseFile } = data;
      if (!caseFile || typeof caseFile !== "object" || Array.isArray(caseFile)
          || Object.keys(caseFile).length !== 3
          || !["before", "after", "reproduce"].every((key) => Object.hasOwn(caseFile, key) && isSingleLine(caseFile[key]))) {
        fail("caseFile must contain only before, after, and reproduce, each a nonempty single line");
      }
    }
  } else if (["outcome", "outcomeText", "verdict", "limits", "failureLine", ...dashboardFields].some((key) => key in data)) {
    fail("outcome, outcomeText, verdict, limits, failureLine, and dashboard fields are only for findings");
  }
  if (!content.trim()) fail("Markdown body is required");
  return { slug, content, metadata: /** @type {PostData} */ (data) };
}

export function readNow() {
  const content = readFileSync(join(root, "now.md"), "utf8").trim();
  const [firstParagraph] = content.split(/\r?\n[ \t]*\r?\n/);
  const updated = content.match(/^Updated: (\d{4}-\d{2}-\d{2})\s*$/m)?.[1];
  if (!firstParagraph || firstParagraph.startsWith("Updated:") || !updated || !isDate(updated)) {
    throw new Error("now.md: expected a first paragraph and an Updated: YYYY-MM-DD line");
  }
  // The homepage shows this sentence as plain text inside a link, so Markdown links keep only their text.
  const plainText = firstParagraph.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ");
  const [sentence] = new Intl.Segmenter("en", { granularity: "sentence" }).segment(plainText);
  return { content, firstSentence: sentence.segment.trim(), updated };
}
