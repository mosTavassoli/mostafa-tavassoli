import { WritingIndex } from "@/components/writing-index";
import { siteName } from "@/data/site";
import { getAllPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/writing", "Writing",
  `Technical writing by ${siteName} on Kafka, distributed systems, and testing what happens when they fail.`,
);

export default function WritingPage() {
  return <WritingIndex title="Writing" posts={getAllPosts()} />;
}
