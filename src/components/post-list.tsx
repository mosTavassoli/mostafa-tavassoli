import { formatLabels, tagLabels } from "@/data/taxonomy";
import type { PostSummary } from "@/lib/posts";
import { VerdictBadge } from "./finding-card";

export function TagLinks({ tags }: { tags: PostSummary["tags"] }) {
  return (
    <ul className="links tag-links" aria-label="Tags">
      {tags.map((tag) => <li key={tag}><a href={`/writing/tag/${tag}`}>{tagLabels[tag]}</a></li>)}
    </ul>
  );
}

export function PostList({ posts, compact = false }: { posts: PostSummary[], compact?: boolean }) {
  if (!posts.length) return <p className="muted">No posts yet.</p>;
  return (
    <ol className={`note-list${compact ? " compact-list" : ""}`}>
      {posts.map((post) => (
        <li key={post.slug}>
          <a className="post-title" href={`/writing/${post.slug}`}>{post.title}</a>
          {!compact && <p>{post.summary}</p>}
          <div className="entry-meta">
            <time className="metadata" dateTime={post.date}>{post.date}</time>
            <a className="metadata" href={`/writing/format/${post.format}`}>{formatLabels[post.format]}</a>
            {!compact && post.format === "finding" && <VerdictBadge verdict={post.verdict} />}
          </div>
        </li>
      ))}
    </ol>
  );
}
