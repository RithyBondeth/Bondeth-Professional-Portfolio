export type EvalSuiteId =
  "structured-json" | "grounded-answer" | "khmer-support";

type EvalTestId =
  | "valid-json"
  | "required-keys"
  | "required-facts"
  | "forbidden-claims"
  | "supported"
  | "citation"
  | "khmer-script"
  | "max-length";

interface EvalRule {
  id: EvalTestId;
  weight: number;
  values?: string[];
  maxLength?: number;
}

export interface EvalTestResult {
  id: EvalTestId;
  passed: boolean;
  weight: number;
  detail: {
    code:
      | "parse-success"
      | "parse-failed"
      | "all-keys-present"
      | "missing"
      | "all-facts-present"
      | "no-forbidden-claims"
      | "found"
      | "supported"
      | "unsupported"
      | "citation-found"
      | "citation-missing"
      | "khmer-found"
      | "khmer-missing"
      | "character-count";
    values?: string[];
    current?: number;
    limit?: number;
  };
}

interface CandidateEvaluation {
  score: number;
  passed: number;
  total: number;
  tests: EvalTestResult[];
}

export interface EvalComparison {
  suiteId: EvalSuiteId;
  candidateA: CandidateEvaluation;
  candidateB: CandidateEvaluation;
  winner: "A" | "B" | "tie";
  meta: {
    mode: "deterministic";
    processingMs: number;
  };
}

const SUITES: Record<EvalSuiteId, EvalRule[]> = {
  "structured-json": [
    { id: "valid-json", weight: 30 },
    {
      id: "required-keys",
      weight: 35,
      values: ["status", "priority"],
    },
    { id: "forbidden-claims", weight: 15, values: ["maybe", "probably"] },
    { id: "max-length", weight: 20, maxLength: 220 },
  ],
  "grounded-answer": [
    {
      id: "required-facts",
      weight: 15,
      values: ["PostgreSQL", "pgvector"],
    },
    { id: "supported", weight: 25 },
    { id: "citation", weight: 20 },
    {
      id: "forbidden-claims",
      weight: 20,
      values: ["guaranteed", "always correct", "zero risk"],
    },
    { id: "max-length", weight: 20, maxLength: 320 },
  ],
  "khmer-support": [
    { id: "khmer-script", weight: 35 },
    {
      id: "required-facts",
      weight: 30,
      values: ["ភ្នំពេញ", "វិស្វករសូហ្វវែរ"],
    },
    {
      id: "forbidden-claims",
      weight: 15,
      values: ["Bangkok", "Singapore"],
    },
    { id: "max-length", weight: 20, maxLength: 260 },
  ],
};

export function isEvalSuiteId(value: string): value is EvalSuiteId {
  return Object.hasOwn(SUITES, value);
}

function parseJson(value: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(value);
    return typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function runRule(response: string, rule: EvalRule): EvalTestResult {
  const normalized = response.toLowerCase();
  let passed = false;
  let detail: EvalTestResult["detail"];

  switch (rule.id) {
    case "valid-json": {
      passed = parseJson(response) !== null;
      detail = { code: passed ? "parse-success" : "parse-failed" };
      break;
    }
    case "required-keys": {
      const parsed = parseJson(response);
      const missing = (rule.values ?? []).filter(
        (key) => typeof parsed?.[key] !== "string" || !parsed[key].trim(),
      );
      passed = missing.length === 0;
      detail = passed
        ? { code: "all-keys-present" }
        : { code: "missing", values: missing };
      break;
    }
    case "required-facts": {
      const missing = (rule.values ?? []).filter((fact) =>
        /^[a-z]/i.test(fact)
          ? !new RegExp("\\b" + fact + "\\b", "i").test(response)
          : !normalized.includes(fact.toLowerCase()),
      );
      passed = missing.length === 0;
      detail = passed
        ? { code: "all-facts-present" }
        : { code: "missing", values: missing };
      break;
    }
    case "forbidden-claims": {
      const found = (rule.values ?? []).filter((claim) =>
        normalized.includes(claim.toLowerCase()),
      );
      passed = found.length === 0;
      detail = passed
        ? { code: "no-forbidden-claims" }
        : { code: "found", values: found };
      break;
    }
    case "supported": {
      // A narrow relation check for this fixture, not general entailment.
      passed =
        /\b(?:stores?|indexes?|searches?|retrieves?|uses?)\b|រក្សាទុក|ស្វែងរក|ប្រើ/.test(
          normalized,
        ) &&
        /\b(?:embeddings?|vectors?|similarity|chunks?)\b|វ៉ិចទ័រ|ស្រដៀង/.test(
          normalized,
        ) &&
        /\bpostgresql\b/.test(normalized) &&
        /\bpgvector\b/.test(normalized) &&
        !/\b(?:not|never|no|without|cannot|unsupported|instead|false)\b|n['’]t\b|មិន|គ្មាន/.test(
          normalized,
        );
      detail = { code: passed ? "supported" : "unsupported" };
      break;
    }
    case "citation": {
      const refs = response.match(/\[[^\]]*\]/g) ?? [];
      passed = refs.length > 0 && refs.every((ref) => ref === "[1]");
      detail = { code: passed ? "citation-found" : "citation-missing" };
      break;
    }
    case "khmer-script": {
      passed = /[\u1780-\u17ff]/.test(response);
      detail = { code: passed ? "khmer-found" : "khmer-missing" };
      break;
    }
    case "max-length": {
      const limit = rule.maxLength ?? 0;
      passed = response.length <= limit;
      detail = {
        code: "character-count",
        current: response.length,
        limit,
      };
      break;
    }
  }

  return { id: rule.id, passed, weight: rule.weight, detail };
}

function evaluateCandidate(
  response: string,
  rules: EvalRule[],
): CandidateEvaluation {
  const tests = rules.map((rule) => runRule(response, rule));
  const total = tests.reduce((sum, test) => sum + test.weight, 0);
  const passed = tests
    .filter((test) => test.passed)
    .reduce((sum, test) => sum + test.weight, 0);

  return {
    score: Math.round((passed / total) * 100),
    passed,
    total,
    tests,
  };
}

export function compareEvalCandidates(
  suiteId: EvalSuiteId,
  candidateA: string,
  candidateB: string,
): EvalComparison {
  const startedAt = performance.now();
  const rules = SUITES[suiteId];
  const evaluationA = evaluateCandidate(candidateA, rules);
  const evaluationB = evaluateCandidate(candidateB, rules);

  return {
    suiteId,
    candidateA: evaluationA,
    candidateB: evaluationB,
    winner:
      evaluationA.score === evaluationB.score
        ? "tie"
        : evaluationA.score > evaluationB.score
          ? "A"
          : "B",
    meta: {
      mode: "deterministic",
      processingMs: Math.max(1, Math.round(performance.now() - startedAt)),
    },
  };
}
