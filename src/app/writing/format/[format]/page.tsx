import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WritingIndex } from "@/components/writing-index";
import { siteName } from "@/data/site";
import { formats, formatLabels } from "@/data/taxonomy";
import { getAllPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => formats.map((format) => ({ format }));

async function getFormat(params: PageProps<"/writing/format/[format]">["params"]) {
  const { format } = await params;
  return formats.find((item) => item === format) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/writing/format/[format]">): Promise<Metadata> {
  const format = await getFormat(params);
  const label = formatLabels[format];
  return pageMetadata(`/writing/format/${format}`, `Format: ${label}`, `Posts by ${siteName} in the ${label} format.`);
}

export default async function FormatPage({ params }: PageProps<"/writing/format/[format]">) {
  const format = await getFormat(params);
  return <WritingIndex format={format} title={`Format: ${formatLabels[format]}`} posts={getAllPosts().filter((post) => post.format === format)} />;
}
