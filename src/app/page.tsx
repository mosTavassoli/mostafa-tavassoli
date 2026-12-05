import { TheStream } from "@/components/evidence-strip";
import { CaseFile, FindingsLedger, LabGrid, Scoreboard } from "@/components/lab-dashboard";
import { PostList } from "@/components/post-list";
import { experiences, profiles, siteDescription, siteName, siteTitle } from "@/data/site";
import { upstream } from "@/data/upstream";
import { readNow } from "@/lib/content-source.mjs";
import { getAllPosts, getProjects, renderMarkdown, type Finding } from "@/lib/posts";
import "./lab.css";

export default async function Home() {
  const posts = getAllPosts();
  const findings = posts.filter((post): post is Finding => post.format === "finding");
  const featured = findings.find((finding) => finding.featured);
  const projects = getProjects();
  const now = await renderMarkdown(readNow().firstParagraph);

  return (
    <div className="lab-dashboard">
      <section className="hero lab-hero">
        <LabGrid />
        <div className="lab-hero-copy">
          <p className="lab-label">{siteName}</p>
          <h1>{siteTitle}</h1>
          <p className="lede">{siteDescription}</p>
          <div className="now-preview">
            <a href="/now">Now:</a>
            <div dangerouslySetInnerHTML={{ __html: now }} />
          </div>
        </div>
        <TheStream findings={findings.toReversed()} />
      </section>

      <Scoreboard findings={findings} />
      {featured && <CaseFile finding={featured} />}
      <FindingsLedger findings={findings} />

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
        <h2 id="upstream">Upstream ledger</h2>
        <table aria-labelledby="upstream">
          <thead><tr><th scope="col">Project / thread</th><th scope="col">Problem / status</th></tr></thead>
          <tbody>
            {upstream.map(({ project, issue, url, problem, status, fixUrl }) => (
              <tr key={url}>
                <th scope="row">{project}<br /><a className="metadata" href={url}>{issue}</a></th>
                <td>{problem}<br /><span className="muted">{status}</span>
                  {fixUrl && <> · <a href={fixUrl}>Proposed fix</a></>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="home-section">
        <h2>Career</h2>
        <ul className="career-list">
          {experiences.map(({ company, role, period }) => (
            <li key={company}>{role}, <strong>{company}</strong> <span className="metadata">{period}</span></li>
          ))}
        </ul>
        <p className="section-link"><a href="/cv">Full CV →</a></p>
      </section>

      <section className="home-section bio">
        <h2>Links</h2>
        <ul className="links evidence-links" aria-label="Profiles and feed">
          <li><a href={profiles.github}>GitHub</a></li>
          <li><a href={profiles.linkedin}>LinkedIn</a></li>
          <li><a href={profiles.dev}>DEV</a></li>
          <li><a href="/feed.xml">RSS</a></li>
        </ul>
      </section>
    </div>
  );
}
