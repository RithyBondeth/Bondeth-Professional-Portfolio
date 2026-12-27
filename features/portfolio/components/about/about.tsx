import { DeferredGlobe } from "../current-focus/deferred-globe";
import LandingCurrentFocus from "../current-focus/current-focus";
import { SectionHeading } from "@/features/portfolio/components/section-heading";
import { getDictionary, type Locale } from "@/shared/i18n";
import { getSiteConfig } from "@/features/portfolio/data/localized-content";

export default function LandingAbout({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const localized = getSiteConfig(lang);
  return (
    <section id="about" className="relative overflow-clip px-6 py-10 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-4 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
          <div>
            <SectionHeading
              section="about"
              className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
            >
              {dict.nav.about}
            </SectionHeading>
            <p className="mt-5 text-base leading-relaxed text-field-muted-foreground">
              {localized.bio[0]}
            </p>
            <LandingCurrentFocus lang={lang} />
          </div>
          <DeferredGlobe
            label={dict.currentFocus.globe.pinLabel}
            description={dict.currentFocus.globe.a11yLabel}
            className="mx-auto w-full max-w-72 lg:max-w-100"
          />
        </div>
      </div>
    </section>
  );
}
