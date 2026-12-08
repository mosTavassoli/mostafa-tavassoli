import { ProjectGroups } from "@/components/project-groups";
import { siteName } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/projects", "Projects",
  `Open-source projects by ${siteName} for testing Kafka consumers, distributed systems, and AI agents under failure.`,
);

export default function ProjectsPage() {
  return (
    <section className="notes-index">
      <h1>Projects</h1>
      <ProjectGroups heading="h2" />
    </section>
  );
}
