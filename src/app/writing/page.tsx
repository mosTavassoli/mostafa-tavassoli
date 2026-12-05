import type { Metadata } from "next";
import { WritingIndex } from "@/components/writing-index";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Writing" };

export default function WritingPage() {
  return <WritingIndex title="Writing" posts={getAllPosts()} />;
}
