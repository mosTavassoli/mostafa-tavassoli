import { notFound } from "next/navigation";
import { shareImage, shareSize } from "@/components/share-image";
import { getAllPosts, getPost } from "@/lib/posts";

export const alt = "Post preview — Systems, tested and explained.";
export const size = shareSize;
export const contentType = "image/png";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => getAllPosts().map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return shareImage(post);
}
