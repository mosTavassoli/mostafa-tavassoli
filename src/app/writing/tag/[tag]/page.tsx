import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WritingIndex } from "@/components/writing-index";
import { tags, tagLabels } from "@/data/taxonomy";
import { getAllPosts } from "@/lib/posts";

export const dynamicParams = false;
export const generateStaticParams = () => tags.map((tag) => ({ tag }));

async function getTag(params: PageProps<"/writing/tag/[tag]">["params"]) {
  const { tag } = await params;
  return tags.find((item) => item === tag) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/writing/tag/[tag]">): Promise<Metadata> {
  return { title: `Topic: ${tagLabels[await getTag(params)]}` };
}

export default async function TagPage({ params }: PageProps<"/writing/tag/[tag]">) {
  const tag = await getTag(params);
  return <WritingIndex title={`Topic: ${tagLabels[tag]}`} posts={getAllPosts().filter((post) => post.tags.includes(tag))} />;
}
