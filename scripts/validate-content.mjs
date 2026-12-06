import { listPostFiles, listProjectFiles, readNow, readPostFile, readProjectFile } from "../src/lib/content-source.mjs";
import { NOW_MAX_AGE_DAYS, utcAgeDays } from "../src/lib/freshness.mjs";

const posts = listPostFiles();
const projects = listProjectFiles();
const checks = [
  ...projects.map((file) => [`projects/${file}`, () => readProjectFile(file)]),
  ...posts.map((file) => [`posts/${file}`, () => readPostFile(file)]),
  ["now.md", () => {
    const { updated } = readNow();
    const age = utcAgeDays(updated);
    if (age > NOW_MAX_AGE_DAYS) {
      console.warn(`WARNING now.md: last updated ${updated} (${age} days ago); the homepage NOW link is hidden.`);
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
if (!process.exitCode) console.log(`Validated ${posts.length} posts, ${projects.length} projects, and now.md.`);
