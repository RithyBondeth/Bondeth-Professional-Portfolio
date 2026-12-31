import { connection } from "next/server";
import { hasProvider } from "@/shared/server/ai/gateway";
import { comparisonModel } from "@/features/labs/server/provider";
import { DetailProgress } from "@/shared/components/reading/detail-progress";
import { LabCover } from "@/features/labs/components/lab-cover";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnimateIn } from "@/shared/components/motion/animate-in";
import { StructuredOutputLab } from "@/features/labs/components/structured-output-lab";
import { getDictionary, hasLocale } from "@/shared/i18n";

interface StructuredOutputPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: StructuredOutputPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { labs } = getDictionary(lang);

  return {
    title: labs.structuredOutputTitle,
    description: labs.structuredOutputDescription,
    alternates: {
      canonical: `/${lang}/labs/structured-output`,
      languages: {
        en: "/en/labs/structured-output",
        km: "/km/labs/structured-output",
        "x-default": "/en/labs/structured-output",
      },
    },
  };
}

export default async function StructuredOutputPage({
  params,
}: StructuredOutputPageProps) {
  await connection();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { labs } = getDictionary(lang);
  const liveAvailable = hasProvider();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 bg-background pb-16 sm:pb-24 font-sans"
    >
      <DetailProgress lang={lang} slug="structured-output" />
      <LabCover
        lang={lang}
        slug="structured-output"
        title={labs.structuredOutputTitle}
        label={labs.experimental}
        mode={
          liveAvailable ? labs.playground.hybridMode : labs.playground.localMode
        }
        live={liveAvailable}
      />
      <div data-tile-content="lab" className="mx-auto max-w-[75rem] px-6">
        <AnimateIn>
          <p className="max-w-3xl text-sm leading-relaxed text-field-muted-foreground">
            {labs.playground.intro}
          </p>
        </AnimateIn>

        <AnimateIn from="up" delay={0.08} className="mt-10">
          <StructuredOutputLab
            lang={lang}
            labels={labs.playground}
            liveAvailable={liveAvailable}
            alternate={
              comparisonModel("model")
                ? lang === "km"
                  ? "ម៉ូដែល B"
                  : "Model B"
                : null
            }
          />
        </AnimateIn>

        <AnimateIn from="up" delay={0.12}>
          <section className="mt-10 grid gap-5 sm:grid-cols-3">
            {labs.playground.steps.map((step, index) => (
              <article
                key={step.title}
                className="rounded-lg border border-border/60 bg-card p-5"
              >
                <span className="text-xs font-semibold text-primary">
                  0{index + 1}
                </span>
                <h2 className="mt-3 text-sm font-semibold text-foreground">
                  {step.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </article>
            ))}
          </section>
        </AnimateIn>

        <AnimateIn from="up" delay={0.15}>
          <div className="mt-8 rounded-lg border border-border/60 bg-card p-6">
            <p className="text-xs font-semibold text-primary">
              {labs.playground.relatedReading}
            </p>
            <Link
              href={`/${lang}/blog/structured-outputs-tool-calling-llms`}
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              {labs.playground.relatedArticle} →
            </Link>
          </div>
        </AnimateIn>
      </div>
    </main>
  );
}
