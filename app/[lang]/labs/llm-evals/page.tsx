import { connection } from "next/server";
import { hasProvider } from "@/shared/server/ai/gateway";
import { DetailProgress } from "@/shared/components/reading/detail-progress";
import { LabCover } from "@/features/labs/components/lab-cover";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnimateIn } from "@/shared/components/motion/animate-in";
import { LlmEvalLab } from "@/features/labs/components/llm-eval-lab";
import { getDictionary, hasLocale } from "@/shared/i18n";

interface LlmEvalsPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: LlmEvalsPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { labs } = getDictionary(lang);

  return {
    title: labs.evalTitle,
    description: labs.evalDescription,
    alternates: {
      canonical: `/${lang}/labs/llm-evals`,
      languages: {
        en: "/en/labs/llm-evals",
        km: "/km/labs/llm-evals",
        "x-default": "/en/labs/llm-evals",
      },
    },
  };
}

export default async function LlmEvalsPage({ params }: LlmEvalsPageProps) {
  await connection();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { labs } = getDictionary(lang);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 bg-background pb-16 sm:pb-24 font-sans"
    >
      <DetailProgress lang={lang} slug="llm-evals" />
      <LabCover
        lang={lang}
        slug="llm-evals"
        title={labs.evalTitle}
        label={labs.experimental}
        mode={labs.evals.localMode}
      />
      <div data-tile-content="lab" className="mx-auto max-w-[75rem] px-6">
        <AnimateIn>
          <p className="max-w-3xl text-sm leading-relaxed text-field-muted-foreground">
            {labs.evals.intro}
          </p>
        </AnimateIn>

        <AnimateIn from="up" delay={0.08} className="mt-10">
          <LlmEvalLab
            lang={lang}
            liveAvailable={hasProvider()}
            labels={labs.evals}
          />
        </AnimateIn>

        <AnimateIn from="up" delay={0.12}>
          <section className="mt-10 grid gap-5 sm:grid-cols-3">
            {labs.evals.steps.map((step, index) => (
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
              {labs.evals.relatedReading}
            </p>
            <Link
              href={`/${lang}/blog/designing-llm-evals-that-catch-regressions`}
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              {labs.evals.relatedArticle} →
            </Link>
          </div>
        </AnimateIn>
      </div>
    </main>
  );
}
