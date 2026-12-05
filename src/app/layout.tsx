import type { Metadata } from "next";
import { Header } from "@/components/header";
import { siteDescription, siteName, siteTitle, siteUrl } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteTitle} — ${siteName}`,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { type: "website", title: siteTitle, siteName, description: siteDescription, url: siteUrl },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="column">{children}</main>
      </body>
    </html>
  );
}
