import { getAllPosts, getProjects } from "@/lib/posts";
import { isFresh } from "@/lib/freshness.mjs";
import { getRelease, upstream } from "@/lib/upstream";

export const RECENT_DAYS = 60;
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const formatShortDate = (date: string) => shortDate.format(new Date(date));

export const getReleases = () => getProjects().flatMap(({ title, slug, repo }) => {
  const release = getRelease(repo);
  return release ? [{ ...release, title, slug }] : [];
});

/** The newest day with a post, a release or a merge, as one line for the homepage; undefined when nothing is recent. */
export function whatsNew(today = new Date()) {
  const releases = getReleases();
  const merges = upstream.flatMap(({ mergedAt, project, kind, boxText }) => mergedAt ? [{
    date: mergedAt,
    text: kind === "issue" ? `${project} fixed an issue I reported` : boxText ? `${project}: ${boxText}` : `${project} merged my pull request`,
  }] : []);
  const posts = getAllPosts();
  const date = [...posts, ...releases, ...merges].map((item) => item.date)
    .filter((day) => isFresh(day, RECENT_DAYS, today)).sort().at(-1);
  if (!date) return undefined;

  const post = posts.find((item) => item.date === date);
  if (post) return { date, text: post.title, href: `/writing/${post.slug}` };
  const released = releases.filter((item) => item.date === date);
  if (released.length) {
    const names = new Intl.ListFormat("en").format(released.map(({ title, version }) => `${title} ${version}`));
    return { date, text: `${names} released`, href: released.length === 1 ? `/projects/${released[0].slug}` : "/now#released-and-merged" };
  }
  const merged = merges.filter((item) => item.date === date);
  return { date, text: merged[0].text, href: "/now#released-and-merged" };
}
