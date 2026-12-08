import { ProjectGroups } from "@/components/project-groups";
import { siteName } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/projects", "Projects",
  `Open-source Kafka consumer crash and redelivery tests, upstream contributions, and earlier experiments by ${siteName}.`,
);

export default function ProjectsPage() {
  return (
    <section className="notes-index">
      <h1>Projects</h1>
      <ProjectGroups heading="h2" />
    </section>
  );
}
