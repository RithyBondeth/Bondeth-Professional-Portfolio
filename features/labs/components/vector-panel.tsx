"use client";
import { useRef, useState, useEffect } from "react";
import { measureRanking, vectorScores } from "../domain/vector-ranking";
import { chip, panel } from "./experiment-controls";

export function VectorPanel({
  km,
  query,
  rows,
  apply,
  result,
  k = 3,
  weight = 70,
}: {
  km: boolean;
  query: string;
  rows: { text: string; lexical: number }[];
  apply: (output: ReturnType<typeof vectorScores> | undefined) => void;
  result?: ReturnType<typeof vectorScores>;
  k?: number;
  weight?: number;
}) {
  const current = useRef<Worker | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);

  const [labels, setLabels] = useState<number[]>([]);
  function stop() {
    current.current?.terminate();
    current.current = null;
    clearTimeout(timer.current);
  }
  useEffect(() => () => stop(), []);
  function compute() {
    setError(false);
    setLoading(true);
    setProgress(0);
    function failed() {
      stop();
      setLoading(false);
      setError(true);
    }
    try {
      const worker = new Worker("/lab-embeddings.js", { type: "module" });
      current.current = worker;
      timer.current = window.setTimeout(failed, 180000);
      worker.onerror = failed;
      worker.onmessage = ({ data }) => {
        if (current.current !== worker) return;
        if (typeof data.progress === "number") {
          setProgress(data.progress);
          return;
        }
        try {
          const output = vectorScores(data.vectors, rows.length);
          stop();
          apply(output);
          setLoading(false);
        } catch {
          failed();
        }
      };
      worker.postMessage([query, ...rows.map((row) => row.text)]);
    } catch {
      failed();
    }
  }
  const ranked = rows
    .map(({ text, lexical }, i) => ({
      i,
      text,
      score: result
        ? (result.scores[i] * weight + lexical * (100 - weight)) / 100
        : lexical,
    }))
    .sort((a, b) => b.score - a.score);
  const top = Math.min(k, rows.length);
  const metrics = labels.length
    ? measureRanking(
        ranked.map((r) => r.i),
        labels,
        top,
      )
    : null;
  return (
    <details className={panel + " mt-6 text-sm leading-6"}>
      <summary className="cursor-pointer text-primary">
        {km
          ? "វ៉ិចទ័រពហុភាសា និងការវាស់គុណភាព"
          : "Multilingual embeddings and relevance"}
      </summary>
      <p className="my-3 text-xs text-muted-foreground">
        {km
          ? "ទាញយក multilingual-e5-small ពី Hugging Face ប្រហែល ១១៨ MB លើកដំបូង។ គណនាវ៉ិចទ័រក្នុងកម្មវិធីរុករក។ សម្គាល់លទ្ធផលពាក់ព័ន្ធដើម្បីវាស់គុណភាព។"
          : "First use downloads multilingual-e5-small from Hugging Face (about 118 MB of weights plus runtime files). The browser computes vectors locally. Mark relevant rows to evaluate the ranking."}
      </p>
      <button
        className={chip}
        type="button"
        disabled={!rows.length || rows.length > 20 || !query.trim()}
        onClick={() => {
          if (loading) {
            stop();
            setLoading(false);
          } else if (result) {
            apply(undefined);
          } else compute();
        }}
      >
        {loading
          ? (km ? "បោះបង់" : "Cancel") + " · " + progress + "%"
          : result
            ? km
              ? "បិទ E5"
              : "Turn off E5"
            : km
              ? "គណនាវ៉ិចទ័រ E5"
              : "Compute E5 embeddings"}
      </button>
      <div role="status" className="mt-3 wrap-anywhere">
        {error &&
          (km
            ? "មិនអាចផ្ទុកម៉ូដែល។ ប្រើលទ្ធផលក្នុងទំព័រ ឬសាកល្បងម្ដងទៀត។"
            : "Model unavailable. Use the local ranking or retry.")}
        <p>
          {result
            ? "E5 · " + weight + "% · 384D"
            : km
              ? "តាមពាក្យ"
              : "Keyword baseline"}
        </p>
        {metrics && (
          <p>
            {km ? "ភាពជាក់លាក់" : "Precision"}@{top}{" "}
            {metrics.precision.toFixed(2)} · {km ? "ភាពគ្រប់គ្រាន់" : "Recall"}@
            {top} {metrics.recall.toFixed(2)} ·{" "}
            {km ? "ច្រាសលំដាប់ដំបូង" : "Reciprocal rank"}{" "}
            {metrics.rr.toFixed(2)}
          </p>
        )}
      </div>
      <ol className="mt-2 max-h-80 overflow-y-auto">
        {ranked.slice(0, 20).map(({ text, i, score }) => (
          <li key={i} className="border-t border-border/50 py-2">
            <label className="flex min-h-11 items-center gap-3">
              <input
                className="accent-primary"
                type="checkbox"
                checked={labels.includes(i)}
                onChange={(e) =>
                  setLabels(
                    e.target.checked
                      ? [...labels, i]
                      : labels.filter((n) => n !== i),
                  )
                }
              />
              <span className="min-w-0 flex-1 wrap-anywhere">{text}</span>
              <span className="shrink-0">
                {result &&
                  (km ? "ក្រុម " : "Group ") + result.groups[i] + " · "}
                {Math.round(score * 100)}%
              </span>
            </label>
            <div className="h-1 rounded bg-secondary">
              <div
                className="h-full rounded bg-primary"
                style={{ width: score * 100 + "%" }}
              />
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}
