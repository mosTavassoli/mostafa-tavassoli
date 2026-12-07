import { FindingsIndex } from "@/components/findings-index";
import { UpstreamReportRows } from "@/components/upstream-reports";
import { getAllFindings } from "@/lib/findings";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/findings", "Findings", "Tested systems, versions, observed outcomes, upstream status, and limits.",
);

export default function FindingsPage() {
  return (
    <>
      <FindingsIndex findings={getAllFindings()} />
      <section className="home-section" aria-labelledby="upstream">
        <h2 id="upstream">Upstream reports</h2>
        <ul role="list"><UpstreamReportRows /></ul>
      </section>
    </>
  );
}
