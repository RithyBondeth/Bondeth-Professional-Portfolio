import {
  assembleRetrievalContext,
  rerankHybrid,
  denseRanking,
  retrievePortfolioContext,
} from "@/features/labs/domain/rag-retrieval";
import { field, labRoute } from "@/features/labs/server/request";
import { askJson, ModelExtractionError } from "@/features/labs/server/provider";

export const POST = labRoute(
  "answer",
  async (body, signal) => {
    const query = field(body.query, 300);
    const { lang, topK, minScore, budget, hybrid } = body;
    if (
      !query ||
      (lang !== "en" && lang !== "km") ||
      typeof hybrid !== "boolean" ||
      typeof topK !== "number" ||
      !Number.isInteger(topK) ||
      topK < 1 ||
      topK > 5 ||
      typeof minScore !== "number" ||
      !(minScore >= 0 && minScore <= 0.9) ||
      typeof budget !== "number" ||
      !Number.isInteger(budget) ||
      budget < 200 ||
      budget > 1200
    )
      return null;
    const result = retrievePortfolioContext(query);
    const weights = body.dense;
    if (
      weights !== undefined &&
      (!hybrid ||
        !Array.isArray(weights) ||
        weights.length !== result.candidates.length ||
        !weights.every((n) => typeof n === "number" && n >= 0 && n <= 1))
    )
      return null;
    const { chunks } = assembleRetrievalContext(
      Array.isArray(weights)
        ? denseRanking(result, weights)
        : hybrid
          ? rerankHybrid(result)
          : result.candidates,
      { topK, minScore, budget },
    );
    if (!chunks.length) return { answer: null };
    const { reply, usage } = await askJson(
      `Answer in ${lang === "km" ? "Khmer" : "English"} using only the supplied sources. If unsupported return {"answer":null}. Otherwise return {"answer":"one concise sentence without citation markers","id":"source id","quote":"exact supporting excerpt copied verbatim from that source"}. Use a single source that supports the whole answer.`,
      { query, sources: chunks.map(({ id, content }) => ({ id, content })) },
      signal,
    );
    if (reply?.answer === null) return { answer: null, usage };
    const source = chunks.find((c) => c.id === reply?.id);
    const quote = field(reply?.quote, 300),
      answer = field(reply?.answer, 600);
    if (
      !source ||
      quote.length < 8 ||
      !source.content.includes(quote) ||
      !answer ||
      /[\[\]]/.test(answer)
    )
      throw new ModelExtractionError("upstream");
    return { answer, id: source.id, quote, usage };
  },
  true,
);
