import type { Metadata } from "next";
import { FindingsIndex } from "@/components/findings-index";
import { getAllFindings } from "@/lib/findings";

export const metadata: Metadata = {
  title: "Findings",
  description: "Tested systems, versions, observed outcomes, upstream status, and limits.",
  alternates: { canonical: "/findings" },
};

export default function FindingsPage() {
  return <FindingsIndex findings={getAllFindings()} />;
}
