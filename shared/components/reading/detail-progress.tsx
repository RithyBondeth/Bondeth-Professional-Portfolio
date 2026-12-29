import { getDictionary, type Locale } from "@/shared/i18n";
import { ReadingProgress } from "./reading-progress";

export function DetailProgress({ lang, slug }: { lang: Locale; slug: string }) {
  const { readingProgress } = getDictionary(lang);
  return (
    <ReadingProgress
      key={slug}
      backToTopLabel={readingProgress.backToTop}
      label={readingProgress.readingPosition}
      introLabel={readingProgress.introduction}
      hint={readingProgress.tileHint}
    />
  );
}
