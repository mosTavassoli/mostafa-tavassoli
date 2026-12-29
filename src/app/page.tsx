import type { Metadata } from "next";
import { CrashGuess } from "@/components/crash-guess";
import { FindingsGlance } from "@/components/findings-glance";
import { JsonLd } from "@/components/json-ld";
import { CaseFile } from "@/components/lab-dashboard";
import { PostList } from "@/components/post-list";
import { ProjectGroups } from "@/components/project-groups";
import { experiences, siteDescription, siteName, siteTitle } from "@/data/site";
import { readNow } from "@/lib/content-source.mjs";
import { HIGHLIGHT_MAX_AGE_DAYS, isFresh, NOW_MAX_AGE_DAYS } from "@/lib/freshness.mjs";
import { getAllPosts, type Finding } from "@/lib/posts";
import { formatShortDate, whatsNew } from "@/lib/recent-work";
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
  const guessPost = posts.find(({ replay }) => replay?.guess);
  const guess = guessPost?.replay?.guess && {
    ...guessPost.replay.guess,
    href: `/writing/${guessPost.slug}`,
    components: guessPost.replay.components,
    rounds: guessPost.replay.guess.rounds.map(({ setup, answer, scenario, steps: [first, last] }) => ({
      setup,
      answer,
      steps: guessPost.replay!.scenarios.find(({ name }) => name === scenario)!.steps.slice(first - 1, last),
    })),
  };
  const featured = findings.find((finding) => finding.featured);
  const buildDate = new Date();
  const highlighted = posts.find((post) => post.highlight);
  const freshHighlight = highlighted && isFresh(highlighted.date, HIGHLIGHT_MAX_AGE_DAYS, buildDate) ? highlighted : undefined;
  // A highlighted post stays on top for its first two weeks; otherwise the newest post, release or merge shows.
  const latest = freshHighlight
    ? { date: freshHighlight.date, text: freshHighlight.highlightText ?? freshHighlight.title, href: `/writing/${freshHighlight.slug}` }
    : whatsNew(buildDate);
  const now = readNow();
  const showNow = isFresh(now.updated, NOW_MAX_AGE_DAYS, buildDate);
  const nowMonth = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(now.updated));

  return (
    <div className="lab-dashboard">
      <JsonLd data={websiteJsonLd} />
      <section className="hero lab-hero">
        <div className="lab-hero-copy">
          <h1>{siteTitle}</h1>
          <p className="lede">{siteDescription}</p>
          {(latest || showNow) && <ul className="hero-updates" aria-label="Recent updates" role="list">
            {latest && <li>
              <a href={latest.href}>
                <span className="hero-update-label">NEW (<time dateTime={latest.date}>{formatShortDate(latest.date)}</time>)</span>
                <span className="hero-update-text">{latest.text}</span>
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
      </section>

      {guess && <CrashGuess {...guess} />}

      <FindingsGlance findings={findings} />

      {featured && <CaseFile finding={featured} />}

      <section className="home-section">
        <h2>Latest posts</h2>
        <PostList posts={posts.slice(0, 4)} compact />
        <p className="section-link"><a href="/writing">All writing →</a></p>
      </section>

      <section className="home-section">
        <h2>Projects</h2>
        <ProjectGroups heading="h3" />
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
