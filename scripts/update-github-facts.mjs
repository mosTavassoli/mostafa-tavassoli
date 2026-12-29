// Refreshes src/data/github-facts.json: the state of every GitHub issue and pull request the
// site links to, and the latest release of each own project. Judgement stays in src/data/upstream.ts.
import { readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const factsFile = new URL("src/data/github-facts.json", root);
const maxQuietDays = 6;
const { GITHUB_TOKEN: token } = process.env;

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`);
  return response.json();
}

async function readSources() {
  const files = ["src/data/upstream.ts", "content/now.md"];
  for (const folder of ["content/posts/", "content/projects/"]) {
    for (const name of await readdir(new URL(folder, root))) if (name.endsWith(".md")) files.push(folder + name);
  }
  return Object.fromEntries(await Promise.all(files.sort().map(async (file) => [file, await readFile(new URL(file, root), "utf8")])));
}

const day = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}T/.test(value ?? "")) throw new Error(`Unexpected date: ${value}`);
  return value.slice(0, 10);
};

async function readThread(key) {
  const [repo, number] = key.split("#");
  const issue = await github(`/repos/${repo}/issues/${number}`);
  if (!issue) return null;
  if (issue.pull_request?.merged_at) return { state: "merged", date: day(issue.pull_request.merged_at) };
  if (issue.state !== "closed") return { state: "open" };
  const reasons = ["completed", "not_planned", "duplicate"];
  return {
    state: "closed",
    date: day(issue.closed_at),
    ...(!issue.pull_request && reasons.includes(issue.state_reason) && { reason: issue.state_reason }),
  };
}

async function readRelease(repo) {
  const release = await github(`/repos/${repo}/releases/latest`);
  if (!release) return null;
  if (!/^[\w.+-]{1,40}$/.test(release.tag_name)) throw new Error(`Unexpected release tag in ${repo}`);
  return {
    version: release.tag_name,
    date: day(release.published_at),
    url: `https://github.com/${repo}/releases/tag/${encodeURIComponent(release.tag_name)}`,
  };
}

const sources = await readSources();
const text = Object.values(sources).join("\n");
const threads = new Set([...text.matchAll(/https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(?:issues|pull)\/(\d+)/g)]
  .map(([, repo, number]) => `${repo}#${number}`.toLowerCase()));
const projects = new Set(Object.entries(sources)
  .filter(([file]) => file.startsWith("content/projects/"))
  .map(([, body]) => /^repo:\s*"https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?"/m.exec(body)?.[1])
  .filter(Boolean));

const old = JSON.parse(await readFile(factsFile, "utf8"));
let failures = 0;
async function collect(keys, previous, read) {
  const entries = await Promise.all([...keys].sort().map(async (key) => {
    try {
      return [key, await read(key) ?? undefined];
    } catch (error) {
      // Keep the last known fact when GitHub doesn't answer for one link.
      failures++;
      console.warn(`::warning::${error.message}`);
      return [key, previous[key]];
    }
  }));
  return Object.fromEntries(entries.filter(([, value]) => value));
}

const links = await collect(threads, old.links, readThread);
const releases = await collect(projects, old.releases, readRelease);
if (failures === threads.size + projects.size) throw new Error("GitHub answered no request; the facts stay as they are.");

const changed = JSON.stringify([links, releases]) !== JSON.stringify([old.links, old.releases]);
const today = new Date().toISOString().slice(0, 10);
const quietDays = (Date.parse(today) - Date.parse(old.checkedAt ?? "2000-01-01")) / 86_400_000;
// Without a change, move the date about once a week, so main doesn't get a commit every day.
// A run with failures never moves it: "checked" must mean that everything was checked.
if (changed || (!failures && quietDays >= maxQuietDays)) {
  const checkedAt = failures ? old.checkedAt : today;
  await writeFile(factsFile, `${JSON.stringify({ checkedAt, links, releases }, null, 2)}\n`);
}
console.log(`${threads.size} links and ${projects.size} projects read, ${failures} failed, ${changed ? "facts changed" : "no change"}.`);
