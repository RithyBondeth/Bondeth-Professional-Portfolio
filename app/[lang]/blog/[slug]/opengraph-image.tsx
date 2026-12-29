import { socialCover } from "@/shared/components/covers/social-cover";
import { getPostBySlug } from "@/features/blog/server";
import { hasLocale } from "@/shared/i18n";

export const alt = "Bondeth · Blog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const post = await getPostBySlug(slug, hasLocale(lang) ? lang : "en");
  if (!post) return new Response(null, { status: 404 });
  return socialCover(slug, post.title, post.tags);
}
