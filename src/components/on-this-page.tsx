import type { ReactNode } from "react";
import { getHeadings } from "@/lib/posts";
import { SectionLinks } from "./section-links";

/** Main text on the left; on wide screens, a list of its sections stays visible on the right. */
export function WithOnThisPage({ html, children }: { html: string; children: ReactNode }) {
  const headings = getHeadings(html);
  if (headings.length < 3) return <div className="page-main">{children}</div>;
  return (
    <div className="page-columns">
      <nav className="page-aside on-this-page" aria-labelledby="on-this-page">
        <p className="aside-title" id="on-this-page">On this page</p>
        <SectionLinks headings={headings} />
      </nav>
      <div className="page-main">{children}</div>
    </div>
  );
}
