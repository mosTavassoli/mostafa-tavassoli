import type { Metadata } from "next";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { ProfileLinks } from "@/components/profile-links";
import { profiles, siteDescription, siteName, siteTitle, siteUrl } from "@/data/site";
import { authorUrl, personId } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteTitle} — ${siteName}`,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  authors: [{ name: siteName, url: authorUrl }],
  verification: { google: "5cni-Ro-ltQ48GDl0wtp01c7DVLP2H_YBZ6Wrv87ngQ" },
};

// Tells search engines and AI assistants who this site is about, and which profiles are the same person.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": personId,
  name: siteName,
  url: authorUrl,
  jobTitle: "Software Engineer II",
  description: siteDescription,
  knowsAbout: ["Apache Kafka", "Distributed systems", "Kubernetes", "Java", "Spring", "Quarkus", "PostgreSQL", "Software architecture"],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Politecnico di Torino" },
  sameAs: [profiles.github, profiles.linkedin, profiles.dev],
};

// Runs before the page is drawn, so a saved choice doesn't flash the other mode first.
const applySavedTheme = `try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body>
        <JsonLd data={personJsonLd} />
        <Header />
        <main className="column">{children}</main>
        <footer className="site-footer">
          <div className="column footer-row">
            <span className="metadata">{siteName} · {siteTitle}</span>
            <ProfileLinks label="Elsewhere" />
          </div>
        </footer>
      </body>
    </html>
  );
}
