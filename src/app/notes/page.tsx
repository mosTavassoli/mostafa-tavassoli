import type { Metadata } from "next";
import { OutcomeBadge } from "@/components/finding-card";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Field notes" };

export default function NotesPage() {
  return (
    <section className="notes-index">
      <h1>Field notes</h1>
      <ol className="note-list">
        {getAllPosts().map((note) => (
          <li key={note.slug}>
            <h2><a href={`/notes/${note.slug}`}>{note.title}</a></h2>
            <p>{note.summary}</p>
            <div className="entry-meta">
              <OutcomeBadge outcome={note.kind === "finding" ? note.outcome : undefined} />
              <time className="metadata" dateTime={note.date}>{note.date}</time>
              <span className="metadata kind">{note.kind}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
