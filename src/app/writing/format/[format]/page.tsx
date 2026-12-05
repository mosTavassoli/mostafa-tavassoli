import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WritingIndex } from "@/components/writing-index";
import { formats, formatLabels } from "@/data/taxonomy";
import { getAllPosts } from "@/lib/posts";

export const dynamicParams = false;
export const generateStaticParams = () => formats.map((format) => ({ format }));

async function getFormat(params: PageProps<"/writing/format/[format]">["params"]) {
  const { format } = await params;
  return formats.find((item) => item === format) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/writing/format/[format]">): Promise<Metadata> {
  return { title: `Format: ${formatLabels[await getFormat(params)]}` };
}

export default async function FormatPage({ params }: PageProps<"/writing/format/[format]">) {
  const format = await getFormat(params);
  return <WritingIndex title={`Format: ${formatLabels[format]}`} posts={getAllPosts().filter((post) => post.format === format)} />;
}
