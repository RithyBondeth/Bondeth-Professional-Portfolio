// Build new objects from allowlisted fields. Never spread imported data into state.
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("object");
  return value as Record<string, unknown>;
}
function schemaConfig(value: unknown) {
  const { schema, sample, expected } = record(value);
  if (
    typeof schema !== "string" ||
    typeof sample !== "string" ||
    typeof expected !== "string" ||
    Math.max(schema.length, sample.length, expected.length) > 8000
  )
    throw Error("schema");
  return { schema, sample, expected };
}
function bool(value: unknown) {
  if (typeof value !== "boolean") throw Error("boolean");
  return value;
}
function range(value: unknown, min: number, max: number, step = 1) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    Math.abs(Math.round((value - min) / step) - (value - min) / step) > 1e-6
  )
    throw Error("range");
  return value;
}
export function policyFrom(value: unknown) {
  const p = record(value);
  return {
    budget: range(p.budget ?? 2400, 128, 2400, 32),
    cap: range(p.cap, 64, 600, 8),
    timeout: range(p.timeout, 3, 30),
  };
}
export function configuration(lab: string, value: unknown, sanitized = false) {
  const v = record(value);
  function text(key: string, max: number) {
    if (sanitized) return "";
    const t = v[key];
    if (typeof t !== "string" || t.length > max) throw Error("text");
    return t;
  }
  switch (lab) {
    case "ai-agent":
      return {
        steps: range(v.steps ?? 3, 1, 3),
        approval: bool(v.approval ?? false),
        goal: text("goal", 300),
        limit: range(v.limit, 1, 3),
        live: false,
      };
    case "voice-ai":
      return {
        text: text("text", 300),
        rate: range(v.rate, 0.6, 1.5, 0.1),
        live: false,
      };
    case "prompt-playground":
      return {
        input: text("input", 1500),
        a: sanitized ? "{{input}}" : text("a", 1000),
        b: sanitized ? "{{input}}" : text("b", 1000),
        compare: false,
        variables: v.variables === undefined ? "" : text("variables", 1500),
        required: v.required === undefined ? "" : text("required", 300),
        temperature: range(v.temperature, 0, 1, 0.1),
        maxTokens: range(v.maxTokens, 64, 600, 8),
        live: false,
      };
    case "ai-guardrails":
      return {
        text: text("text", 3000),
        threshold: range(v.threshold ?? 80, 20, 100, 5),
        strict: bool(v.strict),
        response: bool(v.response),
      };
    case "semantic-search":
      return {
        text: text("text", 5000),
        query: text("query", 300),
        dense: undefined,
        weight: range(v.weight, 0, 100, 5),
      };
    case "document-intelligence":
      return {
        text: text("text", 30000),
        query: text("query", 150),
        size: range(v.size, 80, 800, 20),
      };
    case "structured-output":
      return {
        custom:
          !sanitized && v.custom !== undefined
            ? schemaConfig(v.custom)
            : undefined,
        input: text("input", 2000),
        mode: "rules",
        repair: bool(v.repair),
        compare: false,
      };
    case "rag-retrieval": {
      const settings = record(v.settings);
      return {
        query: text("query", 300),
        hybrid: bool(v.hybrid),
        settings: {
          topK: range(settings.topK, 1, 5),
          minScore: range(settings.minScore, 0, 0.9, 0.05),
          budget: range(settings.budget, 200, 1200, 50),
        },
      };
    }
    case "llm-evals": {
      const rows = sanitized ? [] : v.cases;
      if (!Array.isArray(rows) || rows.length > 3) throw Error("cases");
      const cases = rows.map((row) => {
        const { suiteId, candidateA, candidateB } = record(row);
        if (
          typeof suiteId !== "string" ||
          !["structured-json", "grounded-answer", "khmer-support"].includes(
            suiteId,
          ) ||
          typeof candidateA !== "string" ||
          typeof candidateB !== "string" ||
          candidateA.length > 3000 ||
          candidateB.length > 3000
        )
          throw Error("case");
        return { suiteId, candidateA, candidateB };
      });
      return {
        cases,
        dataset:
          !sanitized && v.dataset !== undefined
            ? text("dataset", 50000)
            : undefined,
        selectedIndex: range(v.selectedIndex, 0, 2),
        threshold: range(v.threshold, 0, 100, 5),
      };
    }
    default:
      throw Error("lab");
  }
}

export function readConfiguration(value: unknown, lab: string, lang: string) {
  const file = record(value);
  if (file.lab !== lab || file.lang !== lang || file.version !== 1)
    throw Error("format");
  const run =
    file.settingsOnly === true
      ? file
      : record(Array.isArray(file.runs) ? file.runs[0] : null);
  return {
    inputs: configuration(lab, run.inputs, file.settingsOnly === true),
    policy: policyFrom(run.policy ?? { cap: 600, timeout: 19 }),
  };
}
