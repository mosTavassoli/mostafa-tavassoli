import { formats, formatLabels, tags } from "@/data/taxonomy";
import type { PostSummary } from "@/lib/posts";
import { PostList, TagLinks } from "./post-list";

export function WritingIndex({ title, posts }: { title: string, posts: PostSummary[] }) {
  return (
    <section className="notes-index">
      <h1>{title}</h1>
      <nav className="writing-filters" aria-label="Filter writing">
        <p>Formats</p>
        <ul className="links">
          <li><a href="/writing">All posts</a></li>
          {formats.map((format) => <li key={format}><a href={`/writing/format/${format}`}>{formatLabels[format]}</a></li>)}
        </ul>
        <p>Topics</p>
        <TagLinks tags={[...tags]} />
      </nav>
      <PostList posts={posts} />
    </section>
  );
}
