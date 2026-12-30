import { formatLabels, tagLabels } from "@/data/taxonomy";
import { formatDate } from "@/lib/dates";
import { getPost, type PostSummary } from "@/lib/posts";
import { FindingOutcome } from "./finding-card";

export function TagLinks({ tags }: { tags: PostSummary["tags"] }) {
  return (
    <ul className="links tag-links" aria-label="Tags">
      {tags.map((tag) => <li key={tag}><a href={`/writing/tag/${tag}`}>{tagLabels[tag]}</a></li>)}
    </ul>
  );
}

// About 220 words per minute, rounded up, from the post body.
function readingMinutes(slug: string) {
  const body = getPost(slug)?.content ?? "";
  return Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / 220));
}

export function PostList({ posts, compact = false }: { posts: PostSummary[], compact?: boolean }) {
  if (!posts.length) return <p className="muted">No posts yet.</p>;
  return (
    <ol className={`note-list${compact ? " compact-list" : ""}`}>
      {posts.map((post) => (
        <li key={post.slug}>
          <a className="post-title" href={`/writing/${post.slug}`}>{post.title}</a>
          <p className={compact ? "post-hook" : undefined}>{post.summary}</p>
          <div className="entry-meta">
            <a className="format-chip" data-format={post.format} href={`/writing/format/${post.format}`}>{formatLabels[post.format]}</a>
            <time className="metadata" dateTime={post.date}>{formatDate(post.date)}</time>
            <span className="metadata">{readingMinutes(post.slug)} min read</span>
            {!compact && post.format === "finding" && <FindingOutcome finding={post} />}
          </div>
        </li>
      ))}
    </ol>
  );
}
