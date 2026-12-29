import facts from "@/data/github-facts.json";
import { upstream as entries } from "@/data/upstream";

type Thread = { state: "open" | "closed" | "merged"; date?: string; reason?: string };
type Release = { version: string; date: string; url: string };

const threads = facts.links as Record<string, Thread | undefined>;
const releases = facts.releases as Record<string, Release | undefined>;

/** The day the daily job last confirmed every fact; undefined before its first run. */
export const factsCheckedAt: string | undefined = facts.checkedAt ?? undefined;

/** The live state of a GitHub issue or pull request, when the daily job tracks it. */
export function getThread(url: string) {
  const match = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(?:issues|pull)\/(\d+)\/?$/.exec(url);
  return match ? threads[`${match[1]}#${match[2]}`.toLowerCase()] : undefined;
}

export const getRelease = (repo: string) => releases[repo.replace(/^https:\/\/github\.com\//, "").replace(/\/$/, "")];

const longDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const formatDate = (date: string) => longDate.format(new Date(date));

const closedAs: Record<string, string> = { not_planned: "closed as not planned", duplicate: "closed as a duplicate" };

/**
 * Hand-written entries hold the judgement (confirmed, released, verified). GitHub facts only move an entry
 * forward when they are ahead of it, so a merge shows up even before anyone edits the entry.
 */
function withFacts(entry: (typeof entries)[number]) {
  const thread = getThread(entry.url);
  const fix = entry.fixUrl ? getThread(entry.fixUrl) : undefined;
  const merge = entry.kind === "pr" ? thread : fix;
  const mergedAt = merge?.state === "merged" ? merge.date : undefined;
  const item = { ...entry, mergedAt, closed: thread?.state === "closed" };
  if (entry.state === "fixed" || entry.state === "merged") return item;
  if (mergedAt) {
    return entry.kind === "pr"
      ? { ...item, state: "merged" as const, status: `Merged ${formatDate(mergedAt)}` }
      : { ...item, state: "fixed" as const, status: `Fix merged ${formatDate(mergedAt)}` };
  }
  if (thread?.state === "closed" && thread.date) {
    const how = entry.kind === "pr" ? "closed without a merge" : closedAs[thread.reason ?? ""] ?? "closed";
    return { ...item, status: `${entry.status}; ${how} ${formatDate(thread.date)}` };
  }
  if (fix?.state === "closed" && fix.date) {
    return { ...item, status: `${entry.status}; that fix was closed without a merge ${formatDate(fix.date)}` };
  }
  return item;
}

export const upstream = entries.map(withFacts);
export type UpstreamItem = (typeof upstream)[number];

/**
 * The steps shown for an entry. A merge implies that the project accepted the problem, but it is not a release:
 * "Released" needs a hand-written releasedIn. A thread closed without a fix ends at "Closed".
 */
export function fixSteps({ kind, state, closed, releasedIn }: UpstreamItem) {
  const step = (label: string, reached: boolean, ended = false) => ({ label, reached, ended });
  const merged = state === "fixed" || state === "merged";
  const accepted = merged || state === "confirmed";
  const start = kind === "pr" ? [step("Opened", true)] : [step("Reported", true), step("Confirmed", accepted)];
  if (closed && !merged) return [...start.filter(({ reached }) => reached), step("Closed", true, true)];
  // Not everything has releases, such as a workshop, so a merged pull request may end at "Merged".
  const release = kind === "issue" || releasedIn ? [step(releasedIn ? `Released ${releasedIn}` : "Released", Boolean(releasedIn))] : [];
  return [...start, step(kind === "pr" ? "Merged" : "Fix merged", merged), ...release];
}
