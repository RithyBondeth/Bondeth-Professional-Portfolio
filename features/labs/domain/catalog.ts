import type { Dictionary } from "@/shared/i18n";

/** Browser- and framework-independent metadata shared by the UI and chatbot. */
export function getLabDefinitions(labs: Dictionary["labs"]) {
  return {
    "structured-output": {
      path: "/labs/structured-output",
      title: labs.structuredOutputTitle,
      usesLiveModel: true,
      description: labs.structuredOutputDescription,
    },
    "rag-retrieval": {
      path: "/labs/rag-retrieval",
      featured: labs.signatureDemo,
      title: labs.ragTitle,
      usesLiveModel: true,
      description: labs.ragDescription,
    },
    "llm-evals": {
      path: "/labs/llm-evals",
      title: labs.evalTitle,
      usesLiveModel: true,
      description: labs.evalDescription,
    },
    "ai-agent": {
      path: "/labs/ai-agent",
      title: labs.agentTitle,
      description: labs.agentDescription,
      usesLiveModel: true,
    },
    "prompt-playground": {
      path: "/labs/prompt-playground",
      title: labs.promptTitle,
      description: labs.promptDescription,
      usesLiveModel: true,
    },
    "ai-guardrails": {
      path: "/labs/ai-guardrails",
      title: labs.guardrailsTitle,
      description: labs.guardrailsDescription,
      usesLiveModel: true,
    },
    "semantic-search": {
      path: "/labs/semantic-search",
      title: labs.semanticTitle,
      description: labs.semanticDescription,
      usesLiveModel: true,
    },
    "document-intelligence": {
      path: "/labs/document-intelligence",
      title: labs.documentTitle,
      description: labs.documentDescription,
      usesLiveModel: true,
    },
    "voice-ai": {
      path: "/labs/voice-ai",
      title: labs.voiceTitle,
      description: labs.voiceDescription,
      usesLiveModel: true,
    },
  };
}
