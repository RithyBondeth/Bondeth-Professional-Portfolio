"use client";
import { useEffect } from "react";
import { track } from "@vercel/analytics";
import type { Locale } from "@/shared/i18n";
export function ProjectVisit({ slug, lang }: { slug: string; lang: Locale }) {
  useEffect(() => {
    track("project_viewed", { slug, lang });
  }, [slug, lang]);
  return null;
}
