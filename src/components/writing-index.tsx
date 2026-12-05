import { formats, formatLabels, tags } from "@/data/taxonomy";
import { getAllPosts, type PostSummary } from "@/lib/posts";
import { PostList, TagLinks } from "./post-list";

export function WritingIndex({ title, posts }: { title: string, posts: PostSummary[] }) {
  // Only offer filters that lead somewhere: a format or topic appears once a post uses it.
  const all = getAllPosts();
  const usedFormats = formats.filter((format) => all.some((post) => post.format === format));
  const usedTags = tags.filter((tag) => all.some((post) => post.tags.includes(tag)));
  return (
    <section className="notes-index">
      <h1>{title}</h1>
      <nav className="writing-filters" aria-label="Filter writing">
        <p>Formats</p>
        <ul className="links">
          <li><a href="/writing">All posts</a></li>
          {usedFormats.map((format) => <li key={format}><a href={`/writing/format/${format}`}>{formatLabels[format]}</a></li>)}
        </ul>
        <p>Topics</p>
        <TagLinks tags={usedTags} />
      </nav>
      <PostList posts={posts} />
    </section>
  );
}
