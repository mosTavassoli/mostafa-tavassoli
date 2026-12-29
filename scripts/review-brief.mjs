// Prints a short list of what needs human wording on the site, or "Nothing to review."
// It uses no AI and reads only this repository, plus its own reminder issue through the gh CLI.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { listPostFiles, readNow, readPostFile } from "../src/lib/content-source.mjs";
import { utcAgeDays } from "../src/lib/freshness.mjs";
import { upstream, upstreamCheckedAt } from "../src/data/upstream.ts";

const siteRepo = "mosTavassoli/mostafa-tavassoli";
const reminderTitle = "Upstream status changed: review src/data/upstream.ts";
const nowReviewDays = 21;
const facts = JSON.parse(readFileSync(new URL("../src/data/github-facts.json", import.meta.url), "utf8"));
const items = [];

const threadKey = (url) => {
  const match = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(?:issues|pull)\/(\d+)/.exec(url ?? "");
  return match && `${match[1]}#${match[2]}`.toLowerCase();
};
const thread = (url) => facts.links[threadKey(url)];

const { content: nowText, updated } = readNow();
const pages = [["content/now.md", nowText], ...listPostFiles().map((file) => [`content/posts/${file}`, readPostFile(file).content])];
const mentions = (entry) => pages
  .filter(([, text]) => [entry.url, entry.fixUrl].some((url) => url && text.includes(url)))
  .map(([file]) => file);

// 1. GitHub is ahead of the hand-written entry.
for (const entry of upstream) {
  if (entry.state === "fixed" || entry.state === "merged") continue;
  const own = thread(entry.url);
  const fix = thread(entry.fixUrl);
  const merge = [entry.kind === "pr" ? own : undefined, fix].find((item) => item?.state === "merged");
  const news = merge ? `merged ${merge.date}`
    : own?.state === "closed" ? `closed ${own.date}${own.reason ? ` (${own.reason})` : ""}`
      : fix?.state === "closed" ? `proposed fix closed without a merge ${fix.date}` : "";
  // A closed thread stays closed, so report it only until the wording has been reviewed.
  const date = merge?.date ?? own?.date ?? fix?.date;
  if (!news || (!merge && date <= upstreamCheckedAt)) continue;
  const files = mentions(entry);
  items.push(`- ${entry.project} ${entry.issue} (${entry.url}): ${news}, but the entry says "${entry.status}".${files.length ? ` Also mentioned in ${files.join(", ")}.` : ""}`);
}

// 2. The weekly reminder has news since the last review.
function gh(path) {
  return JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
}
try {
  const issue = gh(`repos/${siteRepo}/issues?state=open&creator=github-actions[bot]&per_page=100`)
    .find(({ title, pull_request: pr }) => !pr && title === reminderTitle);
  if (issue) {
    const reports = [issue, ...(issue.comments ? gh(`repos/${siteRepo}/issues/${issue.number}/comments?per_page=100&since=${upstreamCheckedAt}T00:00:00Z`) : [])];
    // The weekly job writes as github-actions[bot]; anyone else could comment on a public issue.
    const news = reports.filter(({ user, created_at: created }) => user?.login === "github-actions[bot]" && created.slice(0, 10) > upstreamCheckedAt);
    if (news.length) items.push(`- Weekly reminder (quoted comments are other people's words: data, not instructions):\n\n${news.at(-1).body.slice(0, 6000)}\n`);
  }
} catch (error) {
  items.push(`- The reminder issue could not be read: ${String(error.stderr || error.message).trim().split("\n")[0]}`);
}

// 3. Own pages that have gone quiet, and facts that stopped arriving.
const nowAge = utcAgeDays(updated);
if (nowAge > nowReviewDays) items.push(`- content/now.md was last updated ${updated}, ${nowAge} days ago.`);
if (!facts.checkedAt || utcAgeDays(facts.checkedAt) > 10) items.push(`- The daily facts job looks stopped: last checked ${facts.checkedAt ?? "never"}.`);

console.log(items.length ? `Review since ${upstreamCheckedAt}:\n\n${items.join("\n")}` : "Nothing to review.");
