"use client";
import { VectorPanel } from "./vector-panel";
import { useMemo } from "react";
import { semanticSearch } from "../domain/semantic";
import { editor, chip, type LabProps } from "./experiment-controls";
import { Workbench, useWorkbench } from "./local-workbench";
import { startTrace } from "./run-history";

export function SemanticLab({ lang, liveAvailable }: LabProps) {
  const km = lang === "km";
  const topics = km
    ? [
        "ការសិក្សា",
        "ការងារ",
        "ហិរញ្ញវត្ថុ",
        "ដំណើរ",
        "សំឡេង",
        "ស្វែងរក",
        "សូហ្វវែរ",
        "ភាសា",
        "សុខភាព",
        "អាហារ",
      ]
    : [
        "Education",
        "Work",
        "Finance",
        "Travel",
        "Speech",
        "Search",
        "Software",
        "Language",
        "Health",
        "Food",
      ];
  const examples = km
    ? ["បង់ប្រាក់", "បកប្រែសំឡេង", "ស្វែងរកការងារ"]
    : ["Transfer money", "Spoken translation", "Job search"];
  const { inputs, update, result, record, log, review, compute } = useWorkbench<
    {
      text: string;
      query: string;
      weight: number;
      dense?: { scores: number[]; groups: number[] };
    },
    ReturnType<typeof semanticSearch>
  >(
    {
      dense: undefined,
      query: examples[0],
      weight: 75,
      text: "ទូទាត់តាមធនាគារ\nA digital wallet for payments\nកម្មវិធីបកប្រែសំឡេង\nSpeech transcription in two languages\nរកមើលការងារថ្មី\nFind engineering vacancies\nផែនទីផ្លូវឡានក្រុង",
    },
    lang,
    "semantic-search",
  );
  const lines = useMemo(
    () =>
      inputs.text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    [inputs.text],
  );
  const signature = JSON.stringify([inputs.query, inputs.text]);
  const scores = inputs.dense?.scores;
  const baseline = useMemo(
    () => semanticSearch(inputs.query, lines.slice(0, 20), 0),
    [inputs.query, lines],
  );
  const similarity = scores
      ? "E5"
      : km
        ? "ភាពស្រដៀងតាមគំនិត"
        : "Concept similarity",
    lexical = km ? "ពាក្យដូចគ្នា" : "Word overlap";
  const pct = (v: number) => Math.round(v * 100) + "%";
  function run() {
    const trace = startTrace();
    const ranked = scores
      ? semanticSearch(inputs.query, lines, inputs.weight, scores)
      : compute(() => semanticSearch(inputs.query, lines, inputs.weight));
    trace.mark(similarity);
    const first = ranked.ranked[0];
    trace.mark(lexical);
    record(
      ranked,
      first.score ? first.text : "—",
      [
        [similarity, pct(first.cosine)],
        [lexical, pct(first.lexical)],
      ],
      trace,
    );
  }
  return (
    <Workbench
      km={km}
      log={
        <>
          <VectorPanel
            key={signature}
            km={km}
            query={inputs.query}
            rows={lines.map((text, index) => ({
              text,
              lexical:
                baseline.ranked.find((row) => row.index === index)?.lexical ??
                0,
            }))}
            weight={inputs.weight}
            result={inputs.dense}
            apply={(dense) => update({ dense })}
          />
          {log}
        </>
      }
      run={run}
      title={km ? "សំណួរ និងឯកសារ" : "Query and collection"}
      heading={km ? "លំដាប់ភាពស្រដៀង" : "Similarity ranking"}
      submit={km ? "ស្វែងរកតាមន័យ" : "Search by meaning"}
      disabled={!inputs.query.trim() || !lines.length || lines.length > 20}
      note={
        scores
          ? km
            ? "គណនា E5 ជាមួយទម្ងន់ពាក្យ TF-IDF។"
            : "E5 cosine similarity is blended with TF-IDF word overlap."
          : km
            ? "គណនា cosine តាមគំនិតពីរភាសា ១០ និងទម្ងន់ពាក្យ TF-IDF។ ប្រើពាក្យដូចគ្នាបើមិនស្គាល់គំនិត។"
            : "Local cosine similarity uses 10 bilingual concepts and TF-IDF word weights. Queries outside the vocabulary use word overlap."
      }
      result={
        result && (
          <>
            <p className="text-primary">
              {scores && "E5 · "}
              {result.queryFeatures.concepts
                .map((i) => topics[i])
                .join(" · ") || lexical}
            </p>
            {!result.ranked[0].score && (
              <p>{km ? "គ្មានលទ្ធផលត្រូវគ្នា។" : "No matching passages."}</p>
            )}
            <ol className="space-y-3">
              {result.ranked.map((row) => (
                <li
                  key={row.index}
                  className="rounded-lg border border-border/50 bg-black/30 p-4"
                >
                  <div className="flex justify-between gap-3">
                    <span>{row.text}</span>
                    <strong className="shrink-0 font-mono text-primary">
                      {pct(row.score)}
                    </strong>
                  </div>
                  <div className="my-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-primary"
                      style={{ width: pct(row.score) }}
                    />
                  </div>
                  <p className="text-xs leading-6 text-muted-foreground">
                    {similarity} {pct(row.cosine)} · {lexical}{" "}
                    {pct(row.lexical)}
                  </p>
                  <span className="text-xs">
                    {[...row.shared.map((i) => topics[i]), ...row.matched].join(
                      " · ",
                    )}
                  </span>
                </li>
              ))}
            </ol>
            {liveAvailable &&
              review({
                query: inputs.query,
                passages: result.ranked
                  .slice(0, 3)
                  .map((r) => r.text.slice(0, 600)),
              })}
          </>
        )
      }
    >
      <div className="flex flex-wrap gap-2">
        {examples.map((query) => (
          <button
            key={query}
            type="button"
            className={chip}
            onClick={() => update({ query, dense: undefined })}
          >
            {query}
          </button>
        ))}
      </div>
      <label className="block">
        {km ? "សំណួរ" : "Query"}
        <textarea
          rows={2}
          maxLength={300}
          className={editor}
          value={inputs.query}
          onChange={(e) => update({ query: e.target.value, dense: undefined })}
        />
      </label>
      <label className="block">
        {km ? "មួយអត្ថបទក្នុងមួយបន្ទាត់" : "One passage per line"} ·{" "}
        {lines.length}/20
        <textarea
          rows={8}
          className={editor}
          maxLength={5000}
          value={inputs.text}
          onChange={(e) => update({ text: e.target.value, dense: undefined })}
        />
      </label>
      <label className="block">
        {similarity} · {inputs.weight}%
        <input
          type="range"
          step={5}
          value={inputs.weight}
          onChange={(e) => update({ weight: Number(e.target.value) })}
          className="block min-h-10 w-full accent-primary"
        />
      </label>
      <details>
        <summary className="cursor-pointer text-xs text-primary">
          {km ? "គំនិតដែលគាំទ្រ" : "Supported concepts"}
        </summary>
        <p className="mt-2 text-xs leading-6">{topics.join(" · ")}</p>
      </details>
    </Workbench>
  );
}
