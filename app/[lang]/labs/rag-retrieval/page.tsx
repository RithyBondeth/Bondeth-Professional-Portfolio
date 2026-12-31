import { connection } from "next/server";
import { hasProvider } from "@/shared/server/ai/gateway";
import { DetailProgress } from "@/shared/components/reading/detail-progress";
import { LabCover } from "@/features/labs/components/lab-cover";
import { ragExperienceCopy } from "@/features/labs/components/rag-experience-copy";
import { retrievePortfolioContext } from "@/features/labs/domain/rag-retrieval";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimateIn } from "@/shared/components/motion/animate-in";
import { RagRetrievalLab } from "@/features/labs/components/rag-retrieval-lab";
import { TopicCluster } from "@/features/blog/components/topic-cluster";
import { getDictionary, hasLocale } from "@/shared/i18n";

interface RagRetrievalPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: RagRetrievalPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { labs } = getDictionary(lang);

  return {
    title: labs.ragTitle,
    description: labs.ragDescription,
    alternates: {
      canonical: `/${lang}/labs/rag-retrieval`,
      languages: {
        en: "/en/labs/rag-retrieval",
        km: "/km/labs/rag-retrieval",
        "x-default": "/en/labs/rag-retrieval",
      },
    },
  };
}

export default async function RagRetrievalPage({
  params,
}: RagRetrievalPageProps) {
  await connection();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { labs } = getDictionary(lang);

  const copy = lang === "km" ? ragExperienceCopy.km : ragExperienceCopy.en;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 bg-background pb-16 sm:pb-24 font-sans"
    >
      <DetailProgress lang={lang} slug="rag-retrieval" />
      <LabCover
        lang={lang}
        slug="rag-retrieval"
        title={copy.heading}
        label={labs.ragTitle}
        mode={labs.rag.localMode}
      />
      <div data-tile-content="lab" className="mx-auto max-w-[75rem] px-6">
        <AnimateIn>
          <p className="max-w-3xl text-sm leading-relaxed text-field-muted-foreground">
            {copy.intro}
          </p>
        </AnimateIn>

        <AnimateIn from="up" delay={0.08} className="mt-10">
          <RagRetrievalLab
            liveAvailable={hasProvider()}
            labels={labs.rag}
            lang={lang}
            initialResult={retrievePortfolioContext(labs.rag.presets[0].value)}
          />
        </AnimateIn>

        {/* Supersedes the old single "related reading" link — the cluster
            surfaces the note and video alongside the same blog post. */}
        <TopicCluster lang={lang} current="lab" hubSlug="rag-in-60-seconds" />
      </div>
    </main>
  );
}
