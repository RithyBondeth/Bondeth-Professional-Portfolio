import { redirect, notFound } from "next/navigation";
import { hasLocale } from "@/shared/i18n";

export default async function ArchivedLab({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  redirect(`/${lang}/labs`);
}
