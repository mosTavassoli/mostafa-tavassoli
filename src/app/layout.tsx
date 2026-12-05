import type { Metadata } from "next";
import { Header } from "@/components/header";
import { ProfileLinks } from "@/components/profile-links";
import { profiles, siteDescription, siteName, siteTitle, siteUrl } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteTitle} — ${siteName}`,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  authors: [{ name: siteName, url: siteUrl }],
  verification: { google: "5cni-Ro-ltQ48GDl0wtp01c7DVLP2H_YBZ6Wrv87ngQ" },
  alternates: { canonical: "./", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { type: "website", title: siteTitle, siteName, description: siteDescription, url: siteUrl },
};

// Tells search engines and AI assistants who this site is about, and which profiles are the same person.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: siteName,
  url: siteUrl,
  jobTitle: "Software Engineer",
  description: siteDescription,
  knowsAbout: ["Apache Kafka", "Distributed systems", "Kubernetes", "Java", "Spring", "Quarkus", "PostgreSQL", "Software architecture"],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Politecnico di Torino" },
  sameAs: [profiles.github, profiles.linkedin, profiles.dev],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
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
