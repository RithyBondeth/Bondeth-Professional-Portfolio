import { notFound } from "next/navigation";
import { getAllPosts } from "@/features/blog/server";
import { getLabCatalog } from "@/features/labs/components/lab-catalog";
import {
  getProjects,
  getSiteConfig,
} from "@/features/portfolio/data/localized-content";
import { getDictionary, hasLocale } from "@/shared/i18n";

export const dynamic = "force-static";
export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "km" }];
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { name, title, bio, email, github, resume } = getSiteConfig(lang);
  const projects = getProjects(lang)
    .filter((p) => p.visibility === "public")
    .map(({ title, description, slug }) => ({
      title,
      description,
      href: `/${lang}/projects/${slug}`,
    }));
  const labs = getLabCatalog(getDictionary(lang).labs).map(
    ({ title, description, path }) => ({
      title,
      description,
      href: `/${lang}${path}`,
    }),
  );
  const notes = (await getAllPosts(lang)).map(({ title, excerpt, slug }) => ({
    title,
    description: excerpt,
    href: `/${lang}/blog/${slug}`,
  }));

  return Response.json({
    profile: { name, title, bio, email, github, resume },
    collections: { projects, labs, notes },
  });
}
