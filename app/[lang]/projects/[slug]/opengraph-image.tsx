import { readFile } from "node:fs/promises";
import { join, basename } from "node:path";
import { socialCover } from "@/shared/components/covers/social-cover";
import { getProjects } from "@/features/portfolio/data/localized-content";
import dimensions from "@/features/portfolio/data/project-image-dimensions.json";
import { hasLocale } from "@/shared/i18n";

export const alt = "Bondeth · Projects";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const project = getProjects(hasLocale(lang) ? lang : "en").find(
    (p) => p.slug === slug && p.visibility !== "confidential",
  );
  if (!project) return new Response(null, { status: 404 });
  const images: Record<string, { thumbnail?: string; width: number }> =
    dimensions;
  const file = images[project.image ?? ""]?.thumbnail;
  const preview = file
    ? await readFile(
        join(process.cwd(), "public/project-thumbnails", basename(file)),
      )
    : undefined;
  return socialCover(slug, project.title, [], true, preview);
}
