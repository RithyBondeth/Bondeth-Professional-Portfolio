import { paths, expressions, type ChatTourPath, type GuideCue } from "./types";

export function guideCue(args: Record<string, unknown>): GuideCue {
  return {
    mood: expressions.find((value) => value === args.mood) ?? "happy",
    tour: paths.find((value) => value === args.tour),
  };
}

// Also works for plain streaming replies, offline tours and provider outages.
// Explicit questions take priority over the previous turn's topic.
export function interest(question: string): ChatTourPath | undefined {
  if (
    /\b(hiring|recruit\w*|resume|résumé|cv|career|interview|experience|qualifications?)\b|ជ្រើសរើស|ប្រវត្តិរូប|បទពិសោធន៍/i.test(
      question,
    )
  )
    return "hiring";
  if (
    /\b(ai|llms?|rag|agents?|embeddings?|chatbots?|retrieval|machine learning|openai)\b|បញ្ញាសិប្បនិម្មិត/i.test(
      question,
    )
  )
    return "ai";
  if (
    /\b(build|apps?|website|product|mobile|desktop|shop|estimate|quote|design|services?|budget)\b|កម្មវិធី|សេវាកម្ម|គេហទំព័រ|តម្លៃ/i.test(
      question,
    )
  )
    return "product";
}

export function localReply(question: string, km: boolean) {
  const normalized = question
    .trim()
    .replace(/[.!?។👋🙏\s]+$/u, "")
    .toLowerCase();
  if (/^(hi|hello|hey|សួស្តី|សួស្ដី|ជំរាបសួរ)( byte)?$/.test(normalized))
    return {
      mood: "wave" as const,
      content: km
        ? "សួស្តី! ចង់មើលគម្រោង AI ស្វែងយល់ពីបទពិសោធន៍ ឬពិភាក្សាអំពីផលិតផលថ្មី?"
        : "Hi! Would you like to see AI demos, explore Bondeth’s experience, or plan a product?",
    };
  if (/^(thanks|thank you|អរគុណ|សូមអរគុណ)( byte)?$/.test(normalized))
    return {
      mood: "wink" as const,
      content: km
        ? "រីករាយដែលបានជួយ!"
        : "You’re welcome! I’m here if you want to explore more.",
    };
}
