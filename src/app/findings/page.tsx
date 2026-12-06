import type { Metadata } from "next";
import { FindingsIndex } from "@/components/findings-index";
import { UpstreamReportRows } from "@/components/upstream-reports";
import { getAllFindings } from "@/lib/findings";

export const metadata: Metadata = {
  title: "Findings",
  description: "Tested systems, versions, observed outcomes, upstream status, and limits.",
  alternates: { canonical: "/findings" },
};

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
