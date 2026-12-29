import { CoverHeader } from "@/shared/components/covers/cover-header";
import { CoverHero } from "@/shared/components/covers/cover-transition";
import { GlyphCover } from "@/shared/components/covers/glyph-cover";
import { getDictionary, type Locale } from "@/shared/i18n";
import type { getLabDefinitions } from "@/features/labs/domain/catalog";

export function LabCover({
  lang,
  slug,
  title,
  label,
  mode,
  live = false,
}: {
  lang: Locale;
  slug: keyof ReturnType<typeof getLabDefinitions>;
  title: string;
  label: string;
  mode: string;
  live?: boolean;
}) {
  return (
    <CoverHero>
      <GlyphCover kind="lab" slug={slug}>
        <CoverHeader
          href={`/${lang}/labs`}
          backLabel={getDictionary(lang).labs.backToLabs}
          title={title}
        >
          <p className="text-sm font-semibold text-primary">{label}</p>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium ${live ? "border-primary/20 bg-primary/5 text-primary" : "border-status-success/25 bg-status-success/5 text-status-success"}`}
          >
            {mode}
          </span>
        </CoverHeader>
      </GlyphCover>
    </CoverHero>
  );
}
