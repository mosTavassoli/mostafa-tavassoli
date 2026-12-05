import { listPostFiles, listProjectFiles, readNow, readPostFile, readProjectFile } from "../src/lib/content-source.mjs";

const posts = listPostFiles();
const projects = listProjectFiles();
const checks = [
  ...projects.map((file) => [`projects/${file}`, () => readProjectFile(file)]),
  ...posts.map((file) => [`posts/${file}`, () => readPostFile(file)]),
  ["now.md", readNow],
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
