import { TheStream } from "@/components/evidence-strip";
import { FindingCard } from "@/components/finding-card";
import { PostList } from "@/components/post-list";
import { experiences, profiles, siteDescription, siteTitle } from "@/data/site";
import { upstream } from "@/data/upstream";
import { readNow } from "@/lib/content-source.mjs";
import { getAllPosts, renderMarkdown, type Finding } from "@/lib/posts";

export default async function Home() {
  const posts = getAllPosts();
  const findings = posts.filter((post): post is Finding => post.format === "finding");
  const featured = posts.filter((post) => post.featured);
  const now = await renderMarkdown(readNow().firstParagraph);

  return (
    <>
      <section className="hero">
        <h1>{siteTitle}</h1>
        <p className="lede">{siteDescription}</p>
        <div className="now-preview">
          <a href="/now">Now:</a>
          <div dangerouslySetInnerHTML={{ __html: now }} />
        </div>
      </section>

      <section className="home-section">
        <h2>The Stream</h2>
        <TheStream findings={findings.toReversed()} />
      </section>

      <section className="home-section">
        <h2>Featured posts</h2>
        <div className="findings">
          {featured.map((post) => post.format === "finding"
            ? <FindingCard key={post.slug} post={post} />
            : <article className="finding-card" key={post.slug}>
                <h3><a href={`/writing/${post.slug}`}>{post.title}</a></h3>
                <p>{post.summary}</p>
              </article>)}
        </div>
      </section>

      <section className="home-section">
        <h2>Latest posts</h2>
        <PostList posts={posts.slice(0, 5)} compact />
        <p className="section-link"><a href="/writing">All writing →</a></p>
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
    </>
  );
}
