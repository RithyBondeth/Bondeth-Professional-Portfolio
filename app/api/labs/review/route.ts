import { selectWorkload } from "@/shared/server/ai/telemetry";
import { labRoute } from "@/features/labs/server/request";
import { askJson, ModelExtractionError } from "@/features/labs/server/provider";

export const POST = labRoute(
  "review",
  async (body, signal) => {
    const { lang, lab, decision, risk, rules, query, passages } = body;
    if (lang !== "km" && lang !== "en") return null;
    let data, task;
    if (lab === "ai-guardrails") {
      if (
        typeof decision !== "string" ||
        !["allow", "mask", "block"].includes(decision) ||
        typeof risk !== "number" ||
        !Number.isInteger(risk) ||
        risk < 0 ||
        risk > 100 ||
        !Array.isArray(rules) ||
        rules.length > 6 ||
        !rules.every((rule) =>
          [
            "override",
            "markup",
            "secret",
            "identity",
            "email",
            "phone",
          ].includes(rule),
        )
      )
        return null;
      data = { decision, risk, rules };
      task =
        "Explain the local risk decision and suggest one precaution. Do not change the decision or infer personal values.";
    } else if (lab === "semantic-search" || lab === "document-intelligence") {
      if (
        typeof query !== "string" ||
        query.length > 500 ||
        (lab === "semantic-search" && !query.trim()) ||
        !Array.isArray(passages) ||
        passages.length < 1 ||
        passages.length > 3 ||
        !passages.every(
          (p) => typeof p === "string" && p.trim() && p.length <= 600,
        )
      )
        return null;
      data = { query, passages };
      task =
        (lab === "semantic-search"
          ? "Explain how well the top matches address the query."
          : "Summarize the excerpts, focusing on the query if supplied.") +
        " Use only the provided passages. State any gaps.";
    } else return null;
    selectWorkload(lab);
    const { reply, usage } = await askJson(
      task +
        ' Return {"explanation":string} in ' +
        (lang === "km" ? "Khmer" : "English") +
        " in up to three sentences.",
      data,
      signal,
    );
    if (
      typeof reply?.explanation !== "string" ||
      !reply.explanation.trim() ||
      reply.explanation.length > 3000
    )
      throw new ModelExtractionError("upstream");
    return { explanation: reply.explanation.trim(), usage };
  },
  true,
);
