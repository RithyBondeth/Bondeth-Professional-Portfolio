// Shared bilingual concept axes, plus corpus-specific word dimensions.
// Regular terms retain their own weights when no synonym is known.
const topics = [
  /\b(?:university|college|education|study|degree|school|scholarship|student|tuition|learning)\b|សិក្សា|សាលា|អប់រំ|និស្សិត|អាហារូបករណ៍|រៀន/i,
  /\b(?:career|jobs?|work|employment|hiring|recruitment|vacancies|resume)\b|ការងារ|ជ្រើសរើសបុគ្គលិក|អាជីព/i,
  /\b(?:money|payment|payments|pay|banking|wallet|transfer|finance|invoice|cash)\b|ប្រាក់|ទូទាត់|លុយ|ធនាគារ|ហិរញ្ញវត្ថុ/i,
  /\b(?:trip|travel|route|bus|transport|journey|map|directions|commute)\b|ធ្វើដំណើរ|ដឹកជញ្ជូន|ឡានក្រុង|ផ្លូវ|ផែនទី/i,
  /\b(?:voice|speech|audio|transcription|speak|spoken|recording)\b|សំឡេង|សម្លេង|និយាយ|ថតសំឡេង/i,
  /\b(?:search|retrieve|retrieval|find|lookup|rag|ranking)\b|ស្វែងរក|រកមើល|ស្រាវជ្រាវ/i,
  /\b(?:code|developer|software|programming|coding|engineering|engineer)\b|សរសេរកូដ|វិស្វករ|សូហ្វវែរ|កម្មវិធី/i,
  /\b(?:languages?|translations?|translate|bilingual|multilingual|localization)\b|បកប្រែ|ភាសា/i,
  /\b(?:health|doctor|medical|clinic|hospital|medicine)\b|សុខភាព|វេជ្ជ|ពេទ្យ|គ្លីនិក/i,
  /\b(?:food|meal|dinner|restaurant|lunch|eat|cooking)\b|អាហារ(?!ូបករណ៍)|បាយ|ញ៉ាំ|ម្ហូប/i,
];
const stop = new Set(
  "a an and for from where how can i in is it to on of the what are do my me with តើ និង ខ្ញុំ នៅ ដែល ធ្វើ ដូចម្តេច បាន អ្វី មាន".split(
    " ",
  ),
);
const segmenter = new Intl.Segmenter("km", { granularity: "word" });
export function words(text: string) {
  return [...segmenter.segment(text.toLowerCase().normalize("NFC"))]
    .filter((s) => s.isWordLike && !stop.has(s.segment))
    .map((s) => s.segment);
}
function features(text: string) {
  const concepts = topics.flatMap((pattern, i) =>
    pattern.test(text.normalize("NFC")) ? [i] : [],
  );
  return { concepts, terms: [...new Set(words(text))] };
}
export function semanticSearch(
  query: string,
  lines: string[],
  weight: number,
  dense?: number[],
) {
  const queryFeatures = features(query);
  const rows = lines.map(features);
  const df = new Map<string, number>();
  for (const { terms } of rows)
    for (const term of terms) df.set(term, (df.get(term) ?? 0) + 1);
  const idf = (term: string) =>
    1 + Math.log((1 + lines.length) / (1 + (df.get(term) ?? 0)));
  const norm = (terms: string[]) =>
    Math.sqrt(terms.reduce((sum, t) => sum + idf(t) ** 2, 0));
  const ranked = rows
    .map(({ terms, concepts }, index) => {
      const shared = concepts.filter((i) => queryFeatures.concepts.includes(i));
      const matched = terms.filter((t) => queryFeatures.terms.includes(t));
      const lexical =
        matched.reduce((sum, t) => sum + idf(t) ** 2, 0) /
        (norm(terms) * norm(queryFeatures.terms) || 1);
      const cosine =
        dense?.[index] ??
        shared.length /
          (Math.sqrt(concepts.length * queryFeatures.concepts.length) || 1);
      const ratio = dense || queryFeatures.concepts.length ? weight / 100 : 0;
      return {
        index,
        text: lines[index],
        concepts,
        shared,
        matched,
        lexical,
        cosine,
        score: cosine * ratio + lexical * (1 - ratio),
      };
    })
    .sort((a, b) => b.score - a.score);
  return { queryFeatures, ranked };
}
