import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/shared/i18n";
import { siteConfig } from "@/features/portfolio/data/portfolio";

// Preserve bookmarks from the original embedded desktop.
export default async function DesktopRedirect({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  redirect(`${siteConfig.bondethOS}/${lang}`);
}
