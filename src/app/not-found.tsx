import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="notes-index">
      <p className="metadata">404</p>
      <h1>Page not found</h1>
      <p className="lede">This page doesn’t exist, or its address has changed.</p>
      <ul className="links not-found-links" aria-label="Where to go next">
        <li><a href="/">Homepage</a></li>
        <li><a href="/writing">All writing</a></li>
        <li><a href="/findings">All findings</a></li>
      </ul>
    </section>
  );
}
