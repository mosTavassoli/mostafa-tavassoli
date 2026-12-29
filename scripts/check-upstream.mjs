import { readFile } from "node:fs/promises";

const title = "Upstream status changed: review src/data/upstream.ts";
const maintainerRoles = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);
const dryRun = process.argv.includes("--dry-run");
const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: websiteRepo } = process.env;

async function github(path, body) {
  const response = await fetch(`https://api.github.com${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`GitHub ${response.status} for ${path}${response.headers.get("x-ratelimit-remaining") === "0" ? " (rate limit exhausted)" : ""}`);
  }
  return response.json();
}

async function* pages(path, query = "") {
  for (let page = 1; ; page++) {
    const items = await github(`${path}?per_page=100&page=${page}${query}`);
    yield* items;
    if (items.length < 100) return;
  }
}

function trackedLinks(source) {
  const targets = new Map();
  // upstream.ts uses one plain, quoted url/fixUrl property per line.
  for (const [, , value] of source.matchAll(/^\s*(?:url|fixUrl)\s*:\s*(["'])([^"'\r\n]+)\1/gm)) {
    const url = new URL(value);
    const match = url.origin === "https://github.com"
      && url.pathname.match(/^\/([\w.-]+\/[\w.-]+)\/(issues|pull)\/(\d+)\/?$/);
    if (!match) continue;
    const [, repo, kind, number] = match;
    const link = `https://github.com/${repo}/${kind}/${number}`;
    targets.set(link.toLowerCase(), { repo, isPr: kind === "pull", number, link });
  }
  return [...targets.values()];
}

async function inspect({ repo, isPr, number, link }, cutoff) {
  const issuePath = `/repos/${repo}/issues/${number}`;
  const prPath = `/repos/${repo}/pulls/${number}`;
  const item = await github(isPr ? prPath : issuePath);
  const changes = new Set();
  const afterCheck = (date) => Boolean(date && Date.parse(date) >= cutoff);
  if (afterCheck(item.closed_at)) changes.add(`closed ${item.closed_at}`);
  if (afterCheck(item.merged_at)) changes.add(`merged ${item.merged_at}`);

  // The current state alone does not distinguish an old open item from a reopened one.
  if (afterCheck(item.updated_at)) {
    for await (const event of pages(`${issuePath}/events`)) {
      if (["closed", "reopened"].includes(event.event) && afterCheck(event.created_at)) {
        changes.add(`${event.event} ${event.created_at}`);
      }
    }
  }

  let latestMaintainer = null;
  let newComments = 0;
  const quotes = [];
  async function checkComments(path, count, anchor) {
    if (!count) return;
    for await (const comment of pages(path)) {
      if (afterCheck(comment.created_at)) {
        newComments++;
        if (maintainerRoles.has(comment.author_association) && comment.user?.type !== "Bot") quotes.push(comment);
      }
      if (maintainerRoles.has(comment.author_association)
        && (!latestMaintainer || comment.created_at > latestMaintainer.date)) {
        latestMaintainer = {
          author: comment.user?.login ?? "unknown user",
          date: comment.created_at,
          link: `${link}#${anchor}${comment.id}`,
        };
      }
    }
  }
  await checkComments(`${issuePath}/comments`, item.comments, "issuecomment-");
  if (isPr) await checkComments(`${prPath}/comments`, item.review_comments, "discussion_r");
  if (newComments) changes.add(`${newComments} new comment${newComments === 1 ? "" : "s"}`);

  // Inside a code block GitHub doesn't notify the people a comment mentions.
  const quoted = quotes.slice(-3).map(({ user, created_at: date, body }) =>
    `${user?.login} on ${date.slice(0, 10)}: ${(body ?? "").replace(/`/g, "'").replace(/\s+/g, " ").trim().slice(0, 400)}`);
  const quoteBlock = quoted.length ? `\n\n  \`\`\`text\n${quoted.map((quote) => `  ${quote}`).join("\n")}\n  \`\`\`\n` : "";
  const maintainer = latestMaintainer
    ? `[${latestMaintainer.author}](${latestMaintainer.link}) on ${latestMaintainer.date}`
    : "none";
  const merged = isPr ? `, merged: ${item.merged}` : "";
  const comments = item.comments + (isPr ? item.review_comments : 0);
  const snapshot = `state: ${item.state}${merged}, closed: ${item.closed_at ?? "no"}, comments: ${comments}, updated: ${item.updated_at}, latest maintainer comment: ${maintainer}`;
  return {
    changed: changes.size > 0,
    line: `- [${repo}#${number}](${link}): ${changes.size ? `${[...changes].join("; ")} — ` : ""}${snapshot}${quoteBlock}`,
  };
}

// Counts new public contributions that the site doesn't mention. The report is public, so it gives a
// number and a search link and never names a project that may still be private work.
async function untrackedWork(since) {
  const owner = websiteRepo?.split("/")[0];
  if (!owner) return "";
  const query = `author:${owner} -user:${owner} is:public created:>${since}`;
  const facts = JSON.parse(await readFile(new URL("../src/data/github-facts.json", import.meta.url), "utf8"));
  const { items } = await github(`/search/issues?q=${encodeURIComponent(query)}&per_page=100`);
  const key = ({ repository_url: repo, number }) => `${repo.split("/repos/")[1]}#${number}`.toLowerCase();
  const count = items.filter((item) => !facts.links[key(item)]).length;
  return count && `- ${count} new issue${count === 1 ? " or pull request isn't" : "s or pull requests aren't"} on the site yet: [see them](https://github.com/search?type=issues&q=${encodeURIComponent(query)})`;
}

async function main() {
  if (!dryRun && (!token || !websiteRepo)) {
    throw new Error("Set GITHUB_TOKEN and GITHUB_REPOSITORY, or use --dry-run.");
  }
  const source = await readFile(new URL("../src/data/upstream.ts", import.meta.url), "utf8");
  const checkedAt = source.match(/^\s*export const upstreamCheckedAt\s*=\s*(["'])(\d{4}-\d{2}-\d{2})\1/m)?.[2];
  const checkedDay = new Date(`${checkedAt}T00:00:00Z`);
  if (!Number.isFinite(+checkedDay) || checkedDay.toISOString().slice(0, 10) !== checkedAt) {
    throw new Error("Expected upstreamCheckedAt to be a quoted YYYY-MM-DD date.");
  }
  checkedDay.setUTCDate(checkedDay.getUTCDate() + 1);
  const targets = trackedLinks(source);
  if (!targets.length) throw new Error("No GitHub issue or PR links found in src/data/upstream.ts.");

  const results = [];
  for (const target of targets) results.push(await inspect(target, +checkedDay));
  const changed = results.filter((result) => result.changed);
  const newWork = await untrackedWork(checkedAt);
  const summary = `Upstream check: ${changed.length} of ${targets.length} tracked links changed after ${checkedAt} (UTC).`;
  const report = `${summary}\n\n${[...changed.map(({ line }) => line), newWork].filter(Boolean).join("\n")}`;
  if (dryRun) {
    console.log(`${summary}\n\n${[...results.map(({ line }) => line), newWork].filter(Boolean).join("\n")}`);
    return;
  }
  if (!changed.length && !newWork) return;

  const issues = `/repos/${websiteRepo}/issues`;
  for await (const issue of pages(issues, "&state=open")) {
    if (!issue.pull_request && issue.title === title) {
      await github(`${issues}/${issue.number}/comments`, { body: report });
      return;
    }
  }
  await github(issues, { title, body: report });
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
