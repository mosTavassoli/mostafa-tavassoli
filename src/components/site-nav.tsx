"use client";

import { usePathname } from "next/navigation";

const links = [
  ["/writing", "Writing"], ["/findings", "Findings"], ["/projects", "Projects"], ["/now", "Now"], ["/cv", "CV"],
] as const;

export function SiteNav() {
  const path = usePathname();
  // "page" is this exact page; "true" marks the section a deeper page belongs to.
  const current = (href: string) => (path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined);
  return (
    <nav className="site-nav links" aria-label="Main navigation">
      {links.map(([href, label]) => <a key={href} href={href} aria-current={current(href)}>{label}</a>)}
    </nav>
  );
}
