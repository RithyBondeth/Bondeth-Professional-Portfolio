import { renderPrompt } from "@/features/labs/domain/experiments";
import { field, labRoute } from "@/features/labs/server/request";
import {
  callModel,
  primaryModel,
  comparisonModel,
  ModelExtractionError,
} from "@/features/labs/server/provider";

export const POST = labRoute(
  "prompt",
  async (body, signal) => {
    const template = field(body.template, 1000),
      input = field(body.input, 1500);
    const { temperature, maxTokens, lang } = body;
    const prompt = renderPrompt(template, input);
    if (
      !input ||
      !prompt ||
      (lang !== "en" && lang !== "km") ||
      typeof temperature !== "number" ||
      !(temperature >= 0 && temperature <= 1) ||
      typeof maxTokens !== "number" ||
      !Number.isInteger(maxTokens) ||
      maxTokens < 64 ||
      maxTokens > 600
    )
      return null;
    const started = performance.now();
    const model = body.compare === true ? comparisonModel() : primaryModel();
    if (!model) return null;
    const {
      raw,
      model: actual,
      tokens,
      costUsd,
      truncated,
    } = await callModel(
      model,
      [
        {
          role: "system",
          content: `Respond to the user's prompt in ${lang === "km" ? "Khmer" : "English"} unless the prompt specifies another language. Return only the requested output.`,
        },
        { role: "user", content: prompt },
      ],
      AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      { temperature, maxTokens },
    );
    if (!raw) throw new ModelExtractionError("upstream");
    return {
      text: raw,
      modelMs: Math.round(performance.now() - started),
      usage: { model: actual, tokens, costUsd },
      truncated,
    };
  },
  true,
);
