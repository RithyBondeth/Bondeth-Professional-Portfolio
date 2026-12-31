import { portfolioSource } from "./rag-retrieval";

// Each local answer has a matching Khmer recording. Never substitute a
// recording for dynamically generated text or use a transcript as a URL.
const khmer = {
  education:
    "ហែម ឫទ្ធីបណ្ឌិត បានសិក្សានៅបណ្ឌិត្យសភាបច្ចេកវិទ្យាឌីជីថលកម្ពុជា។ គាត់បញ្ចប់បរិញ្ញាបត្រវិទ្យាសាស្ត្រកុំព្យូទ័រ និងជានិស្សិតអាហារូបករណ៍ Techo Scholar។",
  profile:
    "ហែម ឫទ្ធីបណ្ឌិត ជាវិស្វករសូហ្វវែរ និង AI នៅរាជធានីភ្នំពេញ។ គាត់អភិវឌ្ឍកម្មវិធីវែប កម្មវិធីទូរស័ព្ទ និងប្រព័ន្ធ AI។",
  "current-work":
    "គាត់ជាវិស្វករសូហ្វវែរនៅគណៈកម្មាធិការសេដ្ឋកិច្ច និងធុរកិច្ចឌីជីថល។ គាត់ចូលរួមអភិវឌ្ឍសេវាសាធារណៈតាមគេហទំព័រ និងកម្មវិធីទូរស័ព្ទ។",
  "ai-focus":
    "គាត់ចាប់អារម្មណ៍លើការបង្កើតចម្លើយតាមរចនាសម្ព័ន្ធ ការស្វែងរកឯកសារដើម្បីបង្កើតចម្លើយ និងការប្រើភ្នាក់ងារ AI។ គាត់ក៏សិក្សាពីការប្រើឧបករណ៍ និងការវាយតម្លៃម៉ូដែលភាសាផងដែរ។",
  technology:
    "បច្ចេកវិទ្យាដែលគាត់ប្រើរួមមាន Next.js, React, TypeScript, Nest.js, FastAPI, Python, PostgreSQL, Redis, Docker និង Flutter។",
  empty: "រកមិនឃើញភស្តុតាងគាំទ្រ។",
};

export function localVoiceAnswer(
  source: string | undefined,
  km: boolean,
  empty: string,
) {
  const id = source?.replace(/^khmer-/, "") ?? "empty";
  if (!Object.hasOwn(khmer, id)) return { answer: empty };
  const text = km
    ? khmer[id as keyof typeof khmer]
    : (portfolioSource(id)?.content ?? empty);
  return {
    answer: source ? text + " [" + (km ? source : id) + "]" : text,
    clip: km ? "/voice/km/" + id + ".mp3" : undefined,
  };
}
