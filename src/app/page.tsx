import type { Metadata } from "next";
import { FindingsGlance } from "@/components/findings-glance";
import { JsonLd } from "@/components/json-ld";
import { CaseFile, LabGrid } from "@/components/lab-dashboard";
import { PostList } from "@/components/post-list";
import { experiences, siteDescription, siteName, siteTitle } from "@/data/site";
import { readNow } from "@/lib/content-source.mjs";
import { HIGHLIGHT_MAX_AGE_DAYS, isFresh, NOW_MAX_AGE_DAYS } from "@/lib/freshness.mjs";
import { getAllPosts, getProjects, type Finding } from "@/lib/posts";
import { pageMetadata, personId, siteHref } from "@/lib/seo";
import "./lab.css";

export const metadata: Metadata = {
  ...pageMetadata("/", siteTitle, siteDescription),
  title: { absolute: `${siteTitle} — ${siteName}` },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": siteHref("/#website"),
  name: siteName,
  url: siteHref("/"),
  creator: { "@id": personId },
};

export default function Home() {
  const posts = getAllPosts();
  const findings = posts.filter((post): post is Finding => post.format === "finding");
  const featured = findings.find((finding) => finding.featured);
  const projects = getProjects();
  const buildDate = new Date();
  const highlighted = posts.find((post) => post.highlight);
  const freshHighlight = highlighted && isFresh(highlighted.date, HIGHLIGHT_MAX_AGE_DAYS, buildDate) ? highlighted : undefined;
  const now = readNow();
  const showNow = isFresh(now.updated, NOW_MAX_AGE_DAYS, buildDate);
  const nowMonth = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(now.updated));

  return (
    <div className="lab-dashboard">
      <JsonLd data={websiteJsonLd} />
      <section className="hero lab-hero">
        <LabGrid />
        <div className="lab-hero-copy">
          <p className="lab-label">{siteName}</p>
          <h1>{siteTitle}</h1>
          <p className="lede">{siteDescription}</p>
          {(freshHighlight || showNow) && <ul className="hero-updates" aria-label="Recent updates" role="list">
            {freshHighlight && <li>
              <a href={`/writing/${freshHighlight.slug}`}>
                <span className="hero-update-label">NEW</span>
                <span className="hero-update-text">{freshHighlight.highlightText ?? freshHighlight.title}</span>
                <span className="hero-update-arrow" aria-hidden="true">→</span>
              </a>
            </li>}
            {showNow && <li>
              <a href="/now">
                <span className="hero-update-label">NOW (<time dateTime={now.updated}>{nowMonth}</time>)</span>
                <span className="hero-update-text">{now.firstSentence}</span>
                <span className="hero-update-arrow" aria-hidden="true">→</span>
              </a>
            </li>}
          </ul>}
        </div>
        <FindingsGlance findings={findings} />
      </section>

      {featured && <CaseFile finding={featured} />}

      <section className="home-section">
        <h2>Latest posts</h2>
        <PostList posts={posts.slice(0, 5)} compact />
        <p className="section-link"><a href="/writing">All writing →</a></p>
      </section>

      <section className="home-section">
        <h2>Projects</h2>
        <ul className="lab-projects">
          {projects.map(({ slug, title, status, summary }) => (
            <li key={slug}>
              <a href={`/projects/${slug}`}>{title}</a> <span className="badge kind">{status}</span>
              <p>{summary}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section">
        <h2>Career</h2>
        <ul className="career-list">
          {experiences.map(({ company, role, period }) => (
            <li key={company}><span>{role}, <strong>{company}</strong></span> <span className="metadata">{period}</span></li>
          ))}
        </ul>
        <p className="section-link"><a href="/cv">Full CV →</a></p>
      </section>

    </div>
  );
}
