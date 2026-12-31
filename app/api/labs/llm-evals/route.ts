import {
  compareEvalCandidates,
  isEvalSuiteId,
} from "@/features/labs/domain/llm-evals";
import { field, labRoute } from "@/features/labs/server/request";

export const POST = labRoute("evals", (body) => {
  const a = field(body.candidateA, 3000),
    b = field(body.candidateB, 3000);
  const suite = field(body.suiteId, 32);
  return a && b && isEvalSuiteId(suite)
    ? compareEvalCandidates(suite, a, b)
    : null;
});
