import { remark } from "remark";
import gfm from "remark-gfm";
import { listPostFiles, listProjectFiles, readNow, readPostFile, readProjectFile } from "../src/lib/content-source.mjs";
import { readMermaidFigures } from "../src/lib/mermaid-figures.mjs";
import { readFileSync } from "node:fs";
import { NOW_MAX_AGE_DAYS, FACTS_MAX_AGE_DAYS, utcAgeDays } from "../src/lib/freshness.mjs";
import { validateDiagrams } from "./render-diagrams.mjs";

const posts = listPostFiles();
const projects = listProjectFiles();
const markdown = remark().use(gfm);
const validateFigures = (content) => readMermaidFigures(markdown.parse(content));
const checks = [
  ["diagrams", validateDiagrams],
  ...projects.map((file) => [`projects/${file}`, () => validateFigures(readProjectFile(file).content)]),
  ...posts.map((file) => [`posts/${file}`, () => validateFigures(readPostFile(file).content)]),
  ["now.md", () => {
    const { updated, content } = readNow();
    validateFigures(content);
    const age = utcAgeDays(updated);
    if (age > NOW_MAX_AGE_DAYS) {
      console.warn(`WARNING now.md: last updated ${updated} (${age} days ago); the homepage NOW link is hidden.`);
    }
  }],
  ["src/data/github-facts.json", () => {
    const { checkedAt } = JSON.parse(readFileSync(new URL("../src/data/github-facts.json", import.meta.url), "utf8"));
    const age = checkedAt ? utcAgeDays(checkedAt) : Infinity;
    if (age > FACTS_MAX_AGE_DAYS) {
      console.warn(`WARNING src/data/github-facts.json: last checked ${checkedAt ?? "never"}; see the Upstream status check workflow.`);
    }
  }],
];
for (const [file, check] of checks) {
  try {
    check();
  } catch (error) {
    console.error(error.message.startsWith(`${file}:`) ? error.message : `${file}: ${error.message}`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`Validated ${posts.length} posts, ${projects.length} projects, now.md, and diagrams.`);
