import type { Metadata } from "next";
import { dayJob, experiences, profiles, siteName, siteUrl, skills } from "@/data/site";
import { upstream } from "@/data/upstream";
import { getProjects } from "@/lib/posts";

export const metadata: Metadata = { title: "CV" };

export default function CVPage() {
  const streamjack = getProjects().find(({ slug }) => slug === "streamjack");
  return (
    <article className="entry cv">
      <header className="entry-header">
        <h1>{siteName}</h1>
        <p className="lede">Backend engineer in Milan, focused on reliability, performance, and explaining how distributed systems behave.</p>
        <ul className="links evidence-links entry-detail" aria-label="Profiles">
          <li><a href={siteUrl}>{new URL(siteUrl).hostname}</a></li>
          <li><a href={profiles.github}>GitHub</a></li>
          <li><a href={profiles.linkedin}>LinkedIn</a></li>
        </ul>
      </header>
      <section>
        <h2>Experience</h2>
        <ul className="cv-roles">
          {experiences.map(({ company, role, period, summary }, index) => (
            <li key={company}>
              <h3>{role} · {company}</h3>
              <p className="metadata">{period}</p>
              <p>{summary}</p>
              {index === 0 && <>
                <ul className="impact">{dayJob.impact.map((item) => <li key={item}>{item}</li>)}</ul>
                <p className="metadata">{dayJob.confidentiality}</p>
              </>}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Selected open source</h2>
        <ul>
          {streamjack && <li><a href={streamjack.repo}>{streamjack.title}</a> — {streamjack.summary}</li>}
          {upstream.map(({ project, issue, url, problem, status }) => (
            <li key={url}><a href={url}>{project} {issue}</a> — {problem}. {status}.</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Skills</h2>
        <p>{skills.join(" · ")}</p>
      </section>
    </article>
  );
}
