import { connection } from "next/server";
import { hasProvider } from "@/shared/server/ai/gateway";
import { comparisonModel } from "../server/provider";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailProgress } from "@/shared/components/reading/detail-progress";
import { AnimateIn } from "@/shared/components/motion/animate-in";
import { getDictionary, hasLocale } from "@/shared/i18n";
import { getLabDefinitions } from "../domain/catalog";
import { LabCover } from "./lab-cover";
import { AgentLab } from "./agent-lab";
import { PromptLab } from "./prompt-lab";

import { GuardrailsLab } from "./guardrails-lab";
import { SemanticLab } from "./semantic-lab";
import { DocumentLab } from "./document-lab";
import { VoiceLab } from "./voice-lab";
export type ExperimentProps = { params: Promise<{ lang: string }> };
const components = {
  "ai-agent": AgentLab,
  "prompt-playground": PromptLab,
  "ai-guardrails": GuardrailsLab,
  "semantic-search": SemanticLab,
  "document-intelligence": DocumentLab,
  "voice-ai": VoiceLab,
};
type Slug = keyof typeof components;
export async function experimentMetadata(
  { params }: ExperimentProps,
  slug: Slug,
): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description, path } = getLabDefinitions(
    getDictionary(lang).labs,
  )[slug];
  return {
    title,
    description,
    alternates: {
      canonical: "/" + lang + path,
      languages: {
        en: "/en" + path,
        km: "/km" + path,
        "x-default": "/en" + path,
      },
    },
  };
}
export async function ExperimentPage({
  params,
  slug,
}: ExperimentProps & { slug: Slug }) {
  await connection();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { labs } = getDictionary(lang);
  const { title, description, usesLiveModel } = getLabDefinitions(labs)[slug];
  const liveAvailable = usesLiveModel && hasProvider();
  const Playground = components[slug];
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 bg-background pb-16 sm:pb-24 font-sans"
    >
      <DetailProgress lang={lang} slug={slug} />
      <LabCover
        lang={lang}
        slug={slug}
        title={title}
        label={labs.experimental}
        mode={liveAvailable ? labs.liveModel : labs.playground.localMode}
        live={liveAvailable}
      />
      <div data-tile-content="lab" className="mx-auto max-w-[75rem] px-6">
        <AnimateIn>
          <p className="max-w-3xl text-sm leading-relaxed text-field-muted-foreground">
            {description}
          </p>
        </AnimateIn>
        <AnimateIn from="up" delay={0.08} className="mt-10">
          <Playground
            lang={lang}
            liveAvailable={liveAvailable}
            comparisonAvailable={
              slug === "prompt-playground" && !!comparisonModel()
            }
          />
        </AnimateIn>
      </div>
    </main>
  );
}
