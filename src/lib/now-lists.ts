import { formatDate, formatShortDate } from "@/lib/dates";
import { getReleases, RECENT_DAYS } from "@/lib/recent-work";
import { factsCheckedAt, getThread, upstream } from "@/lib/upstream";
import { isFresh } from "@/lib/freshness.mjs";

const MAX_RECENT = 6;

/** The parts of /now that come from GitHub facts, as Markdown, so they share the page's section list. */
export function nowLists(today = new Date()) {
  if (!factsCheckedAt) return "";
  const released = getReleases().map(({ title, slug, version, date, url }) =>
    ({ date, text: `[${title}](/projects/${slug}) [${version}](${url}) released.` }));
  const merged = upstream.flatMap(({ mergedAt, project, issue, url, problem, status, fixUrl, fixLabel }) => {
    // Link the fix with its label, which credits its author when it isn't mine.
    const fix = fixUrl ? `, [${fixLabel ?? "fix"}](${fixUrl})` : "";
    return mergedAt ? [{ date: mergedAt, text: `${project} [${issue}](${url})${fix}: ${problem}. ${status}.` }] : [];
  });
  const recent = [...released, ...merged]
    .filter(({ date }) => isFresh(date, RECENT_DAYS, today))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_RECENT)
    .map(({ date, text }) => `- **${formatShortDate(date)}:** ${text}`);

  const waiting = new Map<string, string[]>();
  for (const { state, closed, project, issue, url, fixUrl, fixLabel } of upstream) {
    if (closed || (state !== "reported" && state !== "confirmed")) continue;
    const fix = fixUrl && getThread(fixUrl)?.state !== "closed" ? `, with a proposed fix in [${fixLabel ?? "a pull request"}](${fixUrl})` : "";
    const line = `[${issue}](${url})${state === "confirmed" ? " (confirmed)" : ""}${fix}`;
    waiting.set(project, [...(waiting.get(project) ?? []), line]);
  }
  return [
    ...(recent.length ? ["## Released and merged", recent.join("\n")] : []),
    ...(waiting.size ? ["## Waiting on maintainers", [...waiting].map(([project, lines]) => `- **${project}:** ${lines.join("; ")}`).join("\n")] : []),
    `These two lists update by themselves. Checked on GitHub ${formatDate(factsCheckedAt)}. [Every upstream report and its status](/findings#upstream)`,
  ].join("\n\n");
}
