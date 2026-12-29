import { getLabDefinitions } from "@/features/labs/domain/catalog";
import { getDictionary } from "@/shared/i18n";
import { getAllPosts } from "@/features/blog/server";
import { projects } from "@/features/portfolio/data/portfolio";
import { coverSvg } from "@/shared/components/covers/artwork";

export const dynamicParams = false;
export const dynamic = "force-static";

export async function generateStaticParams() {
  const posts = [...(await getAllPosts()), ...(await getAllPosts("km"))];
  return [
    ...Object.keys(getLabDefinitions(getDictionary("en").labs)).map(
      (slug) => "lab-" + slug,
    ),
    ...new Set(posts.map((post) => "blog-" + post.slug)),
    ...projects
      .filter((p) => p.visibility !== "confidential")
      .map((p) => "project-" + p.slug),
  ].map((key) => ({ key }));
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const project = key.startsWith("project-");
  const slug = key.slice(key.indexOf("-") + 1);
  return new Response(coverSvg(slug, project), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
