import {
  searchPortfolio,
  readSources,
  type Usage,
} from "@/features/labs/domain/experiments";
import {
  askJson,
  ModelExtractionError,
  planningModel,
} from "@/features/labs/server/provider";
import { selectWorkload } from "@/shared/server/ai/telemetry";
import { field, labRoute } from "@/features/labs/server/request";

export const maxDuration = 30;

export const POST = labRoute(
  "agent",
  async (body, requestSignal) => {
    const goal = field(body.goal, 300);
    const { limit, lang } = body;
    const steps = body.steps ?? 3;
    if (
      !goal ||
      typeof steps !== "number" ||
      ![1, 2, 3].includes(steps) ||
      (lang !== "km" && lang !== "en") ||
      typeof limit !== "number" ||
      ![1, 2, 3].includes(limit)
    )
      return null;
    if (body.voice === true) selectWorkload("voice");
    const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(15000)]);
    const started = performance.now();
    const stages: { action: string; endMs: number }[] = [];
    const usage: Usage[] = [];
    function finish(action: string) {
      stages.push({ action, endMs: Math.round(performance.now() - started) });
    }
    async function step(instruction: string, data: object) {
      const result = await askJson(
        instruction,
        data,
        signal,
        stages.length < 2 ? planningModel() : undefined,
      );
      usage.push(result.usage);
      return result.reply;
    }
    function totals() {
      return {
        model: [...new Set(usage.map((item) => item.model))].join(" + "),
        tokens: usage.reduce((n, u) => n + u.tokens, 0),
        costUsd: usage.every((u) => u.costUsd !== null)
          ? usage.reduce((n, u) => n + (u.costUsd ?? 0), 0)
          : null,
      };
    }
    const plan = await step(
      'Choose the search tool for this public developer portfolio. Return {"tool":"search","query":"one to five specific keywords in English or Khmer"}. Omit the developer name.',
      { goal },
    );
    const query = field(plan?.query, 150);
    if (plan?.tool !== "search" || !query)
      throw new ModelExtractionError("upstream");
    const matches = searchPortfolio(query);
    finish("search");
    const empty = () => ({
      query,
      matches,
      sources: [],
      answer: null,
      usage: totals(),
      stages,
    });
    if (steps === 1 || !matches.length) return empty();
    const choice = await step(
      `Choose relevant search results for the goal. Return {"tool":"read","ids":["source-id"]} with at most ${limit} unique IDs from matches. Use an empty list if none are relevant.`,
      { goal, matches },
    );
    const ids = choice?.ids;
    if (
      choice?.tool !== "read" ||
      !Array.isArray(ids) ||
      ids.length > limit ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !matches.some((m) => m.id === id))
    )
      throw new ModelExtractionError("upstream");
    const sources = readSources(ids);
    finish("read");
    if (!sources.length) return empty();
    if (steps === 2) return { ...empty(), sources };
    const response = await step(
      `Answer the goal in ${lang === "km" ? "Khmer" : "English"} from these sources only. Return {"answer":"one concise paragraph without citation markers","citations":["source-id"]}. Cite only IDs from sources. If the requested fact is unsupported return {"answer":null}.`,
      { goal, sources },
    );
    finish("answer");
    const citations = response?.citations;
    const text = field(response?.answer, 1500);
    if (
      response?.answer !== null &&
      (!text ||
        /[\[\]]/.test(text) ||
        !Array.isArray(citations) ||
        !citations.length ||
        citations.length > limit ||
        new Set(citations).size !== citations.length ||
        citations.some((id) => !ids.includes(id)))
    )
      throw new ModelExtractionError("upstream");
    const answer = text
      ? text + " " + citations.map((id: string) => "[" + id + "]").join(" ")
      : null;
    return { query, matches, sources, answer, usage: totals(), stages };
  },
  true,
);
