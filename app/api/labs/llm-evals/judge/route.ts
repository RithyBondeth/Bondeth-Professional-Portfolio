import { isEvalSuiteId } from "@/features/labs/domain/llm-evals";
import { field, labRoute } from "@/features/labs/server/request";
import { askJson, ModelExtractionError } from "@/features/labs/server/provider";
import { getDictionary } from "@/shared/i18n";

export const POST = labRoute(
  "judge",
  async (body, signal) => {
    const A = field(body.candidateA, 3000),
      B = field(body.candidateB, 3000);
    const suite = field(body.suiteId, 32);
    const lang = body.lang;
    if (!A || !B || !isEvalSuiteId(suite) || (lang !== "en" && lang !== "km"))
      return null;
    const labels = getDictionary(lang).labs.evals;
    const preset = labels.presets.find((p) => p.suiteId === suite);
    if (!preset) return null;
    const { reply, usage } = await askJson(
      `Independently judge both answers for factual accuracy, relevance, instruction following and citation support when required. Use the reference for meaning, allow paraphrase. Give a brief justification in ${lang === "km" ? "Khmer" : "English"}. Schema: {"winner":"A" or "B" or "tie","reason":"one sentence"}.`,
      {
        task: preset.prompt,
        reference: preset.candidateA,
        context: suite === "grounded-answer" ? labels.context : undefined,
        A,
        B,
      },
      signal,
    );
    const reason = field(reply?.reason, 800);
    if (!reason || !["A", "B", "tie"].includes(reply.winner))
      throw new ModelExtractionError("upstream");
    return { winner: reply.winner, reason, usage };
  },
  true,
);
