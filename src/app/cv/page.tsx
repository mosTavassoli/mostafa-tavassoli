import type { Metadata } from "next";
import { certifications, dayJob, education, experiences, profiles, siteName, siteUrl, skills, teaching } from "@/data/site";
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
        <ul className="cv-oss">
          {streamjack && (
            <li>
              <strong>{streamjack.title}</strong>: Kafka consumer crash testing
              <p className="muted">{streamjack.summary}</p>
              <p className="metadata"><a href={streamjack.repo}>GitHub</a></p>
            </li>
          )}
          {upstream.map(({ project, issue, url, problem, status, fixUrl, fixLabel }) => (
            <li key={url}>
              <strong>{project}</strong>: {problem}
              <p className="muted">{status}</p>
              <p className="metadata">
                <a href={url}>{issue}</a>
                {fixUrl && <> · <a href={fixUrl}>{fixLabel ?? "Proposed fix"}</a></>}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Education</h2>
        <ul className="cv-roles">
          {education.map(({ degree, school, year, detail }) => (
            <li key={degree}>
              <h3>{degree} · {school}</h3>
              <p className="metadata">{year}</p>
              {detail && <p>{detail}</p>}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Teaching and publications</h2>
        <ul>{teaching.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section>
        <h2>Skills and certification</h2>
        <p>{skills.join(" · ")}</p>
        <p>{certifications.map(({ name, year }) => `${name} (${year})`).join(" · ")}</p>
      </section>
    </article>
  );
}
