import {
  portfolioSource,
  rerankHybrid,
  retrievePortfolioContext,
} from "./rag-retrieval";

export interface Usage {
  model: string;
  tokens: number;
  costUsd?: number | null;
}
export interface Source {
  id: string;
  title: string;
  content: string;
}
export interface AgentRun {
  query: string;
  matches: { id: string; title: string; score: number }[];
  sources: Source[];
  answer: string | null;
  usage?: Usage;
  stages?: { action: "search" | "read" | "answer"; endMs: number }[];
}
export function searchPortfolio(query: string) {
  return rerankHybrid(retrievePortfolioContext(query))
    .filter((c) => c.score >= 0.22)
    .slice(0, 5)
    .map(({ id, title, score }) => ({ id, title, score }));
}

export function readSources(ids: string[]): Source[] {
  return ids.map((id) => {
    const source = portfolioSource(id);
    if (!source) throw new Error("Unknown source");
    return { id, title: source.title, content: source.content };
  });
}

const questionWords = new Set([
  "bondeth",
  "rithy",
  "ហែម",
  "ឫទ្ធីបណ្ឌិត",
  "តើ",
  "គាត់",
  "បាន",
  "នៅ",
  "ទីណា",
  "និង",
  "ទទួល",
  "អ្វី",
  "អ្វីខ្លះ",
  "លើ",
  "receive",
]);
export function localResearch(
  query: string,
  limit: number,
  mark: (action: "search" | "read") => void,
  steps = 3,
): AgentRun {
  // Strip common question words and expand bilingual topic names before ranking.
  const terms = retrievePortfolioContext(query).queryTerms;
  const keywords = terms
    .filter((term) => !questionWords.has(term))
    .flatMap((term) => {
      if (term === "ចាប់អារម្មណ៍" || term === "interests")
        return ["interests", "focus"];
      if (term === "បច្ចេកវិទ្យា") return ["technology", "stack"];
      return [term];
    });
  const search = keywords.join(" ") || query;
  const matches = searchPortfolio(search);
  mark("search");
  if (steps === 1) return { query: search, matches, sources: [], answer: null };
  const ids: string[] = [];
  for (const match of matches) {
    // Avoid reading both translations of the same source.
    if (
      ids.some(
        (id) => id.replace(/^khmer-/, "") === match.id.replace(/^khmer-/, ""),
      )
    )
      continue;
    ids.push(match.id);
    if (ids.length === limit) break;
  }
  const sources = readSources(ids);
  mark("read");
  return {
    query: search,
    matches,
    sources,
    answer:
      steps === 2
        ? null
        : sources.map((s) => s.content + " [" + s.id + "]").join("\n\n") ||
          null,
  };
}

export function validAgentRun(run: AgentRun, limit: number) {
  return (
    typeof run.query === "string" &&
    Array.isArray(run.matches) &&
    run.matches.length <= 5 &&
    run.matches.every(
      (m) =>
        typeof m?.id === "string" &&
        portfolioSource(m.id)?.title === m.title &&
        Number.isFinite(m.score),
    ) &&
    Array.isArray(run.sources) &&
    run.sources.length <= limit &&
    run.sources.every((s) => {
      const source = portfolioSource(s?.id);
      return (
        source &&
        source.content === s.content &&
        source.title === s.title &&
        run.matches.some((m) => m.id === s.id)
      );
    }) &&
    Array.isArray(run.stages) &&
    run.stages.length > 0 &&
    run.stages.every(
      (stage) =>
        ["search", "read", "answer"].includes(stage?.action) &&
        Number.isFinite(stage.endMs),
    ) &&
    (run.answer === null ||
      (typeof run.answer === "string" &&
        run.sources.some((s) => run.answer?.includes("[" + s.id + "]"))))
  );
}

export function renderPrompt(template: string, input: string) {
  if (template.split("{{input}}").length !== 2) return null;
  return template.replace("{{input}}", () => input);
}

export interface PromptReply {
  modelMs?: number;
  text: string;
  usage: Usage;
  truncated: boolean;
}
