import { tags, tagLabels } from "@/data/taxonomy";
import { getAllPosts } from "@/lib/posts";
import { rssResponse } from "@/lib/rss";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => tags.map((tag) => ({ tag }));

export async function GET(_request: Request, { params }: RouteContext<"/writing/tag/[tag]/feed.xml">) {
  const { tag: slug } = await params;
  const tag = tags.find((value) => value === slug);
  if (!tag) return new Response(null, { status: 404 });

  return rssResponse(getAllPosts().filter((post) => post.tags.includes(tag)), { slug: tag, label: tagLabels[tag] });
}
