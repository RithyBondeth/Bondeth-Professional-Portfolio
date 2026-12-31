"use client";
import { SectionMascot } from "@/shared/components/mascot/section-mascot";

import { GlyphMoundText } from "@/shared/components/ui/glyph-mound-text";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { skillGroups } from "@/features/portfolio/data/portfolio";
import { skillIconId } from "@/features/portfolio/components/skills/skill-icon-id";
import { trackCvDownload } from "../../lib/track-cv-download";
import { Magnetic } from "@/shared/components/motion/magnetic";
import { scrollToSection } from "@/shared/components/motion/smooth-scroll";
import { TiltCard } from "@/shared/components/motion/tilt-card";
import { getDictionary, type Locale } from "@/shared/i18n";
import { getSiteConfig } from "@/features/portfolio/data/localized-content";

const PORTRAIT_TECHNOLOGY_ROWS = [
  { category: "Full Stack", sources: ["Mobile", "Frontend", "Backend"] },
  { category: "Databases", sources: ["Databases"] },
  { category: "AI & ML", sources: ["AI & ML"] },
  { category: "Cloud & DevOps", sources: ["Cloud", "DevOps & Tools"] },
].map(({ category, sources }) => {
  const skills = sources.flatMap(
    (source) =>
      skillGroups.find((group) => group.category === source)?.skills ?? [],
  );
  // Even the short database row needs a full group wider than the portrait.
  const half = Array.from(
    { length: Math.ceil(10 / skills.length) * skills.length },
    (_, index) => skills[index % skills.length],
  );
  return { category, half };
});

function PortraitTechnologies() {
  return (
    <div aria-hidden="true" className="portrait-technologies">
      {PORTRAIT_TECHNOLOGY_ROWS.map(({ category, half }, row) => (
        <div
          key={category}
          className="portrait-tech-row"
          data-category={category}
          data-dir={row % 2 === 0 ? "left" : "right"}
        >
          <div
            className="portrait-tech-track"
            style={
              {
                "--tech-duration": `${32 + row * 4}s`,
                "--tech-delay": `${row * -7}s`,
              } as CSSProperties
            }
          >
            {Array.from({ length: 2 }, (_, copy) => (
              <div key={copy} className="portrait-tech-group">
                {half.map((skill, index) => (
                  <span
                    key={`${skill.name}-${index}`}
                    className="portrait-tech"
                    data-technology={skill.name}
                    style={
                      {
                        "--tech-color-light": skill.colorLight ?? skill.color,
                        "--tech-color-dark": skill.color,
                      } as CSSProperties
                    }
                  >
                    {/* The projects section supplies the shared SVG symbols. */}
                    <svg aria-hidden="true" focusable="false">
                      <use href={`#${skillIconId(skill.icon)}`} />
                    </svg>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LandingHero({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const localized = getSiteConfig(lang);

  return (
    <section className="relative isolate flex items-center overflow-hidden px-6 pt-28 pb-8 text-foreground lg:min-h-screen lg:py-28">
      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 lg:grid-cols-[1.08fr_.92fr] lg:gap-16">
        <div className="text-center lg:text-left">
          <p className="hero-kicker mb-6 hidden text-xs font-semibold uppercase tracking-[0.2em] text-primary lg:block">
            {lang === "km"
              ? "ទទួលគម្រោងឯករាជ្យ · ភ្នំពេញ"
              : "Freelance developer · Phnom Penh"}
          </p>
          {/* The name and rotating roles remain English in both locales. Mark
              that explicitly so Khmer-only heading metrics do not expand this
              Latin display type. */}
          <h1
            lang="en"
            className="mb-4 text-4xl font-semibold leading-[.95] tracking-[-.055em] sm:text-5xl lg:mb-7 lg:text-7xl xl:text-8xl"
          >
            <GlyphMoundText
              variant="name"
              text={localized.name}
              className="mx-auto grid w-fit max-w-full pb-[.04em] lg:mx-0"
            />
            <span lang={lang} className="lg:hidden">
              <GlyphMoundText
                text={localized.title}
                className="mt-2 grid text-lg leading-snug tracking-normal text-primary sm:text-xl"
              />
            </span>
            <GlyphMoundText
              text={dict.hero.titles[0]}
              alternate={dict.hero.titles[1]}
              className="hidden pb-2 text-primary lg:grid"
            />
          </h1>
          <p className="hero-copy mx-auto max-w-xl text-sm leading-relaxed text-field-muted-foreground sm:text-base lg:mx-0 lg:text-lg">
            {lang === "km"
              ? "ខ្ញុំជួយក្រុមការងារបង្កើតកម្មវិធីវេប ទូរស័ព្ទ កុំព្យូទ័រ និងឧបករណ៍ AI ចាប់ពីគំរូដំបូងរហូតដល់ដាក់ឱ្យប្រើប្រាស់។"
              : "I help teams turn an idea into a working product, from the first prototype to launch. I build web, mobile and desktop apps and AI tools."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 max-[380px]:gap-x-1 lg:mt-9 lg:justify-start">
            <Magnetic strength={0.22} className="hero-action">
              <a
                href="#contact"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection("contact");
                }}
                className="btn-fx btn-fx-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-primary-fill px-5 text-sm font-semibold text-primary-foreground"
              >
                {lang === "km" ? "ចាប់ផ្ដើមគម្រោង" : "Start a project"}{" "}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            </Magnetic>
            <Magnetic className="hero-action">
              <a
                href="#projects"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection("projects");
                }}
                className="btn-fx inline-flex min-h-12 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold hover:border-primary/50 hover:text-primary"
              >
                {dict.hero.viewWork} <ArrowDown size={15} aria-hidden />
              </a>
            </Magnetic>
            <a
              href={localized.resume}
              download
              onClick={() => trackCvDownload("hero")}
              className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-field-muted-foreground hover:text-primary"
            >
              <Download size={15} aria-hidden />
              {lang === "km" ? "ទាញយកប្រវត្តិរូប" : "Download résumé"}
            </a>
            <div className="contents lg:flex lg:w-full lg:flex-wrap lg:items-center lg:gap-x-4">
              <Link
                className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-primary hover:underline lg:px-0"
                href={`/${lang}/profile`}
              >
                {dict.hero.profile} <ArrowUpRight aria-hidden size={14} />
              </Link>
              <div className="flex w-full flex-wrap items-center justify-center gap-x-3 text-xs font-medium text-field-muted-foreground lg:w-auto lg:justify-start">
                <a
                  href="#experience"
                  className="inline-flex min-h-11 items-center hover:text-primary hover:underline"
                >
                  {lang === "km" ? "បទពិសោធន៍នៅ DEBC" : "Engineering at DEBC"}
                </a>
                <a
                  href="#recognition"
                  className="inline-flex min-h-11 items-center gap-2 hover:text-primary hover:underline"
                >
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-primary"
                  />
                  {lang === "km"
                    ? "ស្តង់កម្ពុជា · FrancoTech ២០២៦"
                    : "FrancoTech 2026"}
                </a>
              </div>
            </div>
          </div>
        </div>

        <TiltCard
          maxTilt={4.5}
          hoverScale={1.008}
          className="hero-portrait group relative mx-auto aspect-[1.08] w-full max-w-[16rem] rounded-2xl lg:mx-0 lg:ml-auto lg:aspect-[.84] lg:max-w-[29rem]"
        >
          <div
            aria-hidden
            className="hero-portrait-detail portrait-backing absolute inset-x-[3%] bottom-[1%] top-[5%] translate-x-3 translate-y-3 rounded-2xl"
          />

          <div className="portrait-frame relative isolate mx-auto h-[94%] w-[88%] overflow-hidden rounded-2xl border border-border/60 bg-card shadow-[0_28px_75px_rgb(0_0_0/.14)]">
            <span aria-hidden className="portrait-stage" />
            <PortraitTechnologies />
            <Image
              src="/bondeth.webp"
              alt={lang === "km" ? "ហែម ឫទ្ធីបណ្ឌិត" : "Rithy Bondeth"}
              fill
              preload
              sizes="(max-width: 1023px) 226px, (max-width: 1279px) 40vw, 465px"
              className="portrait-image z-10 object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <span aria-hidden className="portrait-scan z-30" />
          </div>

          <div className="absolute left-0 bottom-[6%] z-10">
            <SectionMascot
              section="hero"
              label={lang === "km" ? "សួស្តី" : "Welcome"}
              className="!w-12 lg:!w-16"
            />
          </div>
          <div className="hero-portrait-detail absolute bottom-[2%] right-0 rounded-full border border-border/60 bg-background/92 px-3 py-1.5 shadow-[0_12px_30px_rgb(0_0_0/.12)] backdrop-blur-xl lg:px-5 lg:py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 shrink-0 rounded-full bg-emerald-500" />
              <p className="text-xs font-semibold text-foreground sm:text-sm">
                {lang === "km" ? "ភ្នំពេញ · UTC+7" : "Phnom Penh · UTC+7"}
              </p>
            </div>
          </div>
        </TiltCard>
      </div>
      <button
        onClick={() => scrollToSection("projects")}
        className="hero-scroll absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-field-muted-foreground lg:flex"
        aria-label={dict.hero.scroll}
      >
        {dict.hero.scroll}
        <span className="h-10 w-px bg-linear-to-b from-primary to-transparent" />
      </button>
    </section>
  );
}
