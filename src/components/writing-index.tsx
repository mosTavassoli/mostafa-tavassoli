import { formats, formatLabels, tagLabels, tags } from "@/data/taxonomy";
import { getAllPosts, type PostSummary } from "@/lib/posts";
import { PostList } from "./post-list";

type Current = { format?: (typeof formats)[number]; tag?: (typeof tags)[number] };

export function WritingIndex({ title, posts, format: currentFormat, tag: currentTag }: { title: string, posts: PostSummary[] } & Current) {
  // Only offer filters that lead somewhere: a format or topic appears once a post uses it.
  const all = getAllPosts();
  const usedFormats = formats.filter((format) => all.some((post) => post.format === format));
  const usedTags = tags.filter((tag) => all.some((post) => post.tags.includes(tag)));
  const current = (active: boolean) => (active ? "page" : undefined);
  const unfiltered = !currentFormat && !currentTag;
  return (
    <section className="notes-index">
      <h1>{title}</h1>
      {unfiltered && <p className="lede">Findings, deep dives, decisions, and notes on how real systems behave.</p>}
      <nav className="writing-filters" aria-label="Filter writing">
        <ul className="links" aria-label="Formats">
          <li><a href="/writing" aria-current={current(unfiltered)}>All posts</a></li>
          {usedFormats.map((format) => (
            <li key={format}><a href={`/writing/format/${format}`} aria-current={current(format === currentFormat)}>{formatLabels[format]}</a></li>
          ))}
        </ul>
        <details open={currentTag !== undefined}>
          <summary>Topics</summary>
          <ul className="links" aria-label="Topics">
            {usedTags.map((tag) => (
              <li key={tag}><a href={`/writing/tag/${tag}`} aria-current={current(tag === currentTag)}>{tagLabels[tag]}</a></li>
            ))}
          </ul>
        </details>
      </nav>
      <PostList posts={posts} />
    </section>
  );
}
