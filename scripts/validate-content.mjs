import { remark } from "remark";
import gfm from "remark-gfm";
import { listPostFiles, listProjectFiles, readNow, readPostFile, readProjectFile } from "../src/lib/content-source.mjs";
import { readMermaidFigures } from "../src/lib/mermaid-figures.mjs";
import { upstreamCheckedAt } from "../src/data/upstream.ts";
import { NOW_MAX_AGE_DAYS, UPSTREAM_MAX_AGE_DAYS, utcAgeDays } from "../src/lib/freshness.mjs";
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
  ["src/data/upstream.ts", () => {
    const age = utcAgeDays(upstreamCheckedAt);
    if (age > UPSTREAM_MAX_AGE_DAYS) {
      console.warn(`WARNING src/data/upstream.ts: last checked ${upstreamCheckedAt} (${age} days ago); review the upstream links.`);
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
