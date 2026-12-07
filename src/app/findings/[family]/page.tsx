import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FindingsIndex } from "@/components/findings-index";
import { getAllFindings, getFindingFamilies } from "@/lib/findings";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getFindingFamilies(getAllFindings()).map(({ slug }) => ({ family: slug }));

export async function generateMetadata({ params }: PageProps<"/findings/[family]">): Promise<Metadata> {
  const { family: slug } = await params;
  const family = getFindingFamilies(getAllFindings()).find((item) => item.slug === slug) ?? notFound();
  return pageMetadata(
    `/findings/${family.slug}`, `Findings: ${family.label}`,
    `Tested ${family.label} systems, observed outcomes, and limits.`,
  );
}

export default async function FindingFamilyPage({ params }: PageProps<"/findings/[family]">) {
  const { family: slug } = await params;
  const findings = getAllFindings();
  const family = getFindingFamilies(findings).find((item) => item.slug === slug) ?? notFound();
  return <FindingsIndex findings={findings} family={family} />;
}
