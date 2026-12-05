import { EventStream } from "@/components/evidence-strip";
import { FindingCard } from "@/components/finding-card";
import { dayJob, profiles } from "@/data/site";
import { upstream } from "@/data/upstream";
import { getAllPosts, type Finding } from "@/lib/posts";

export default function Home() {
  const featured = getAllPosts().filter((note): note is Finding => note.kind === "finding" && note.featured === true);

  return (
    <>
      <section className="hero">
        <p className="metadata">A field notebook for Kafka failures</p>
        <h1>Mostafa Tavassoli</h1>
        <p className="tagline">I kill Kafka consumers mid-flight to see what gets lost.</p>
        <p className="lede">I’m a backend engineer in Milan with a Java and Kotlin background, now working on .NET healthcare SaaS at Doctolib.</p>
        <EventStream />
      </section>

      <section className="home-section">
        <h2>Featured findings</h2>
        <div className="findings">{featured.map((note) => <FindingCard key={note.slug} note={note} />)}</div>
        <p className="section-link"><a href="/notes">All field notes →</a></p>
      </section>

      <section className="home-section">
        <h2 id="upstream">Upstream</h2>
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
        <h2>Decisions from my day job</h2>
        <ul className="impact">{dayJob.impact.map((item) => <li key={item}>{item}</li>)}</ul>
        <p className="muted">{dayJob.confidentiality}</p>
      </section>

      <section className="home-section bio">
        <h2>About me</h2>
        <p>I write about what happens when backend systems are interrupted and what those failures mean for design. I’m open to conversations about backend reliability and open-source work.</p>
        <ul className="links evidence-links" aria-label="Profiles">
          <li><a href={profiles.github}>GitHub</a></li>
          <li><a href={profiles.linkedin}>LinkedIn</a></li>
          <li><a href={profiles.dev}>DEV</a></li>
        </ul>
      </section>
    </>
  );
}
