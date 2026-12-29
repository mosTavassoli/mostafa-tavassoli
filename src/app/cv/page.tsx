import { AcceptedReports } from "@/components/upstream-reports";
import { certifications, cvProjects, education, experiences, languages, location, profiles, siteName, siteUrl, skills, teaching } from "@/data/site";
import { getProjects } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";
import "./cv.css";

export const metadata = pageMetadata(
  "/cv", "CV", `${siteName}’s CV: backend engineering experience, skills, education, and selected open-source work.`,
);

export default function CVPage() {
  const projects = getProjects();
  const ownProjects = cvProjects.flatMap(({ slug, description }) => {
    const project = projects.find((item) => item.slug === slug);
    return project ? [{ ...project, description }] : [];
  });
  return (
    <article className="cv">
      <header className="cv-header">
        <h1>{siteName}</h1>
        <p className="cv-tagline">Software Engineer II · Backend: C#/.NET, Java/Kotlin · Independent Kafka reliability work</p>
        <div className="cv-contact">
          <span>{location}</span>
          <ul className="links" aria-label="Profiles" role="list">
            <li><a href={siteUrl}>{new URL(siteUrl).hostname}</a></li>
            <li><a href={profiles.github}>GitHub</a></li>
            <li><a href={profiles.linkedin}>LinkedIn</a></li>
          </ul>
        </div>
      </header>
      <div className="cv-grid">
        <div className="cv-stack">
          <section>
            <h2>Experience</h2>
            <ul className="cv-entries" role="list">
              {experiences.map(({ company, role, period, summary, highlights, note }) => (
                <li key={company}>
                  <div className="cv-dated">
                    <h3>{role} · {company}</h3>
                    <span className="cv-date">{period}</span>
                  </div>
                  <p>{summary}</p>
                  <ul className="cv-bullets">{highlights.map((item) => <li key={item}>{item}</li>)}</ul>
                  {note && <p className="cv-note">{note}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Personal projects</h2>
            <ul className="cv-entries" role="list">
              {ownProjects.map(({ slug, title, description, repo }) => (
                <li key={slug}>
                  <div className="cv-dated">
                    <h3>{title}</h3>
                    <a className="cv-date" href={repo} aria-label={`${title} on GitHub`}>GitHub</a>
                  </div>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Open-source contributions</h2>
            <AcceptedReports />
          </section>
        </div>
        <div className="cv-stack">
          <section>
            <h2>Skills</h2>
            <ul className="cv-short-list" role="list">
              {skills.map(({ group, items }) => <li key={group}><strong>{group}:</strong> {items.join(", ")}</li>)}
            </ul>
          </section>
          <section>
            <h2>Education</h2>
            <ul className="cv-entries" role="list">
              {education.map(({ degree, school, year, detail }) => (
                <li key={degree}>
                  <div className="cv-dated">
                    <h3>{degree} · {school}</h3>
                    <time className="cv-date" dateTime={year}>{year}</time>
                  </div>
                  {detail && <p className="cv-note">{detail}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Certification</h2>
            <ul className="cv-short-list" role="list">
              {certifications.map(({ name, year }) => (
                <li className="cv-dated" key={name}>
                  <span>{name}</span>
                  <time className="cv-date" dateTime={year}>{year}</time>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Teaching &amp; publications</h2>
            <ul className="cv-bullets cv-teaching">{teaching.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h2>Languages</h2>
            <ul className="cv-languages" role="list">
              {languages.map(({ name, level }) => <li key={name}><strong>{name}</strong> {level}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
