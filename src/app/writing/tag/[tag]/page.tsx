import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WritingIndex } from "@/components/writing-index";
import { siteName } from "@/data/site";
import { tags, tagLabels } from "@/data/taxonomy";
import { getAllPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => tags.map((tag) => ({ tag }));

async function getTag(params: PageProps<"/writing/tag/[tag]">["params"]) {
  const { tag } = await params;
  return tags.find((item) => item === tag) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/writing/tag/[tag]">): Promise<Metadata> {
  const tag = await getTag(params);
  const label = tagLabels[tag];
  return pageMetadata(`/writing/tag/${tag}`, `Topic: ${label}`, `Technical writing by ${siteName} on ${label}.`);
}

export default async function TagPage({ params }: PageProps<"/writing/tag/[tag]">) {
  const tag = await getTag(params);
  return <WritingIndex tag={tag} title={`Topic: ${tagLabels[tag]}`} posts={getAllPosts().filter((post) => post.tags.includes(tag))} />;
}
