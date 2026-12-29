export const profiles = {
  github: "https://github.com/mosTavassoli",
  linkedin: "https://www.linkedin.com/in/mostafa-tavassoli/",
  dev: "https://dev.to/mostavassoli",
};

export const dayJob = {
  impact: [
    "Reduced a database operation from more than seven minutes to 25 seconds using set-based processing.",
    "Built, with my team and from scratch, patient invoice delivery through Doctolib’s patient messaging, with API error handling.",
    "Contributed to syncing clinic availability into Doctolib calendars, with staged rollout per site.",
    "Added CI integration tests for file uploads.",
    "Made the app Kubernetes-ready: environment-based configuration, failing fast on missing settings.",
  ],
  confidentiality: "Descriptions are intentionally high-level and exclude confidential implementation details.",
};

export const experiences = [
  { company: "Doctolib", role: "Software Engineer II", period: "2026 — Present", summary: "Backend (.NET) for Doctolib’s clinic-management software in Italy: platform integrations, reliability, and Kubernetes readiness.", highlights: dayJob.impact, note: dayJob.confidentiality },
  { company: "Hlpy", role: "Software Engineer", period: "2024 — 2026", summary: "Backend engineering for roadside assistance.", highlights: ["Backend tools for operational workflows.", "REST APIs and partner integrations."] },
  { company: "Digit", role: "Software Developer", period: "2023 — 2024", summary: "Backend development with a focus on maintainability.", highlights: ["API contracts, backend modules, and tests.", "Production database migrations."] },
  { company: "Impakter", role: "Web Developer", period: "2022 — 2023", summary: "Web development for sustainability data.", highlights: ["Real-time metrics endpoints.", "Reusable dashboard components."] },
  { company: "Illimity", role: "Frontend Developer", period: "2021 — 2022", summary: "Frontend and backend contributions for internal tools.", highlights: ["Internal dashboards and Azure AD authentication.", "Java backend contributions and MySQL changes."] },
];

export const education = [
  { degree: "MSc in Computer Engineering", school: "Politecnico di Torino", year: "2023", detail: "Thesis: State-Aware Migration in Edge Mobile Applications (Kubernetes, cloud/edge computing, distributed systems)." },
  { degree: "MSc in Mechatronics Engineering", school: "Azad University", year: "2012" },
];

export const certifications = [{ name: "AWS Certified Cloud Practitioner", year: "2024" }];

export const teaching = [
  "Lecturer in IT and web programming for BSc students, University of Applied Science and Technology (2012 — 2017).",
  "Author of two books: Application of Information and Communication Technology (2015) and Blogging (2017).",
  "Co-author of four peer-reviewed papers on RFID-based control systems and robotics (2011 — 2012).",
];

export const skills = [
  { group: "Languages", items: ["Java", "Kotlin", "C#"] },
  { group: "Platforms", items: ["Apache Kafka", "Kubernetes", "PostgreSQL"] },
  { group: "Practices", items: ["REST APIs", "failure testing", "integration testing"] },
];

export const languages = [
  { name: "English", level: "fluent" },
  { name: "Italian", level: "basic" },
  { name: "German", level: "basic" },
  { name: "Persian", level: "native" },
];

export const location = "Milan, Italy";
export const siteUrl = "https://mostafatavassoli.com";
export const siteName = "Mostafa Tavassoli";
export const siteTitle = "Systems, tested and explained.";
export const siteDescription = "I’m Mostafa, a Software Engineer II at Doctolib. I find out how real systems behave, from Kafka and Kubernetes to Java and databases, and write it down so you don’t have to learn it the hard way.";

// Own projects on the CV, in order. Slugs match files in content/projects.
export const cvProjects = [
  {
    slug: "streamjack",
    description: "Java tool that tests whether Kafka consumers lose records or process them twice after a crash, using a real broker.",
  },
  {
    slug: "pgrace",
    description: "Java library for JUnit that races real operations against PostgreSQL and checks the committed data against business rules. Published on Maven Central.",
  },
];
