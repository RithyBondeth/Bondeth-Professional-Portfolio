"use client";
import { DatasetPanel } from "./benchmark-panels";
import {
  RunHistory,
  startTrace,
  useRunHistory,
  usageMetrics,
  type Metric,
} from "./run-history";

import { compareEvalCandidates, type EvalSuiteId } from "../domain/llm-evals";
import { useState } from "react";
import { LiveReview } from "./live-review";
import { useLabRequest } from "../lib/use-lab-request";
import { track } from "@vercel/analytics";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { holdForSkeleton } from "@/features/labs/lib/hold-for-skeleton";
import type {
  EvalComparison,
  EvalTestResult,
} from "@/features/labs/domain/llm-evals";
import type { Dictionary } from "@/shared/i18n";

type Status = "idle" | "loading" | "success" | "error";

export function LlmEvalLab(props: {
  lang: string;
  liveAvailable: boolean;
  labels: Dictionary["labs"]["evals"];
}) {
  const { labels } = props;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = labels.presets[selectedIndex];
  const [cases, setCases] = useState(labels.presets);
  const { candidateA, candidateB } = cases[selectedIndex];
  const [batch, setBatch] = useState<EvalComparison[]>([]);
  const [threshold, setThreshold] = useState(80);
  const [dataset, setDataset] = useState<{ raw: string; id: number }>();
  const history = useRunHistory<{
    dataset?: string;
    cases: typeof cases;
    selectedIndex: number;
    threshold: number;
  }>(props.lang);
  const l = history.labels;
  const request = useLabRequest();
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<EvalComparison | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    request.cancel();
    setStatus("idle");
    setResult(null);
    setError(null);
    setBatch([]);
  }
  function edit(key: "candidateA" | "candidateB", value: string) {
    reset();
    setCases(
      cases.map((row, i) =>
        i === selectedIndex ? { ...row, [key]: value } : row,
      ),
    );
  }
  function selectSuite(index: number) {
    reset();
    setSelectedIndex(index);
  }
  function record(
    reports: EvalComparison[],
    trace: ReturnType<typeof startTrace>,
    review?: Record<string, unknown>,
  ) {
    const metrics: Metric[] = [
      [l.cases, reports.length],
      [l.threshold, threshold + "%"],
    ];
    for (const key of ["candidateA", "candidateB"] as const) {
      const suffix = " " + key.slice(-1);
      const mean = Math.round(
        reports.reduce((sum, r) => sum + r[key].score, 0) / reports.length,
      );
      const count = reports.filter((r) => r[key].score >= threshold).length;
      metrics.push(
        [
          (reports.length === 1 ? l.score : labels.average) + suffix,
          mean + "%",
        ],
        [l.passed + suffix, count + "/" + reports.length],
      );
    }
    if (review)
      metrics.push(
        [
          l.review,
          review.winner === "tie" ? labels.draw : String(review.winner),
        ],
        ...usageMetrics(review.usage, l),
      );
    history.save({
      title: review
        ? l.review
        : reports.length > 1
          ? labels.batch
          : selected.label,
      inputs: {
        cases: reports.length > 1 ? cases : [cases[selectedIndex]],
        selectedIndex,
        threshold,
      },
      summary: review
        ? String(review.reason)
        : reports
            .map(
              (r) =>
                cases.find((c) => c.suiteId === r.suiteId)?.label +
                " · A " +
                r.candidateA.score +
                "% · B " +
                r.candidateB.score +
                "%",
            )
            .join("\n"),
      output: {
        reports,
        review,
        context: reports.some((r) => r.suiteId === "grounded-answer")
          ? labels.context
          : undefined,
      },
      metrics,
      stages: trace.stages,
    });
  }
  async function runEvaluation(all = false) {
    const signal = request.start();
    setStatus("loading");
    setError(null);
    setBatch([]);
    const trace = startTrace();
    try {
      const reports = await Promise.all(
        (all ? cases : [cases[selectedIndex]]).map(
          async ({ suiteId, candidateA, candidateB, label }) => {
            const report = await request
              .postLab<EvalComparison>(
                "llm-evals",
                { suiteId, candidateA, candidateB },
                signal,
              )
              .catch((error) => {
                signal.throwIfAborted();
                if (error instanceof Error && error.message === "invalid")
                  throw error;
                return compareEvalCandidates(
                  suiteId as EvalSuiteId,
                  candidateA,
                  candidateB,
                );
              });
            if (
              report.suiteId !== suiteId ||
              !Array.isArray(report.candidateA?.tests) ||
              !Array.isArray(report.candidateB?.tests) ||
              report.candidateA.tests.length !== report.candidateB.tests.length
            )
              throw new Error();
            request.accept(report);
            trace.mark(label);
            return report;
          },
        ),
      );
      trace.mark(l.check);
      await holdForSkeleton(trace.started);
      if (signal.aborted) return;
      record(reports, trace);
      if (all) setBatch(reports);
      setResult(reports[all ? selectedIndex : 0]);
      setStatus("success");
      track("lab_run", {
        lab: "llm-evals",
        suite: all ? "all" : selected.suiteId,
      });
    } catch {
      if (signal.aborted) return;
      setResult(null);
      setError(labels.error);
      setStatus("error");
    }
  }
  return (
    <div>
      <section className="rounded-lg border border-border/60 bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              01 / test-suite
            </p>
            <h2 className="mt-2 text-lg font-semibold text-foreground">
              {labels.suiteHeading}
            </h2>
          </div>
          <span className="rounded-full border border-status-success/25 bg-status-success/5 px-3 py-1 font-mono text-[10px] text-status-success">
            {labels.localMode}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {labels.presets.map((preset, index) => (
            <button
              key={preset.suiteId}
              type="button"
              aria-pressed={selectedIndex === index}
              onClick={() => selectSuite(index)}
              className={`btn-fx btn-fx-chip min-h-11 rounded-lg border px-3 font-mono text-xs ${
                selectedIndex === index
                  ? "border-primary-fill bg-primary-fill text-primary-foreground"
                  : "border-border/60 bg-background text-muted-foreground hover:border-primary/30 hover:text-primary"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-lg border border-border/50 bg-background p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {labels.prompt}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">
            {selected.prompt}
            {selected.suiteId === "grounded-answer" && (
              <span className="mt-2 block text-xs text-muted-foreground">
                {labels.context}
              </span>
            )}
          </p>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <CandidateEditor
            id="candidate-a"
            label={`${labels.candidate} A`}
            value={candidateA}
            onChange={(v) => edit("candidateA", v)}
          />
          <CandidateEditor
            id="candidate-b"
            label={`${labels.candidate} B`}
            value={candidateB}
            onChange={(v) => edit("candidateB", v)}
          />
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {labels.privacy}
        </p>

        <details className="mt-3 text-xs text-muted-foreground">
          <summary className="cursor-pointer leading-7 text-primary">
            {l.advanced}
          </summary>
          <label className="mt-2 flex flex-wrap items-center gap-3">
            {l.threshold}
            <input
              type="range"
              className="min-h-8 accent-primary"
              min={0}
              max={100}
              step={5}
              value={threshold}
              onChange={(e) => {
                reset();
                setThreshold(Number(e.target.value));
              }}
            />
            <span className="font-mono">{threshold}%</span>
          </label>
        </details>
        {status === "error" && (
          <p
            role="alert"
            aria-live="polite"
            className="mt-4 font-mono text-xs text-status-danger"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={
            !candidateA.trim() || !candidateB.trim() || status === "loading"
          }
          onClick={() => runEvaluation()}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 btn-fx btn-fx-primary rounded-lg bg-primary-fill px-5 font-mono text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden>✓</span>
          {status === "loading" ? labels.running : labels.run}
        </button>
        <button
          type="button"
          disabled={
            status === "loading" ||
            cases.some((c) => !c.candidateA.trim() || !c.candidateB.trim())
          }
          className="mt-3 min-h-11 w-full rounded-lg border border-border/60 text-xs text-primary disabled:opacity-50"
          onClick={() => runEvaluation(true)}
        >
          {labels.batch} ({cases.length})
        </button>
        {status === "loading" && (
          <button
            type="button"
            className="mt-2 min-h-11 text-sm text-primary"
            onClick={reset}
          >
            {props.lang === "km" ? "បោះបង់" : "Cancel"}
          </button>
        )}
      </section>

      <section
        aria-live="polite"
        className="technical-palette mt-6 rounded-lg border border-border/60 bg-technical-surface p-5 sm:p-6"
      >
        <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
          02 / evaluation-report
        </p>
        <h2 className="mt-2 text-lg font-semibold text-foreground">
          {labels.resultsHeading}
        </h2>

        {status === "loading" ? (
          <div className="mt-5" aria-hidden>
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-border/50 bg-black/30 p-5"
                >
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="mt-3 h-10 w-20" />
                  <Skeleton className="mt-3 h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-3 rounded-lg border border-border/50 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4"
                >
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-8" />
                </div>
              ))}
            </div>
          </div>
        ) : !result ? (
          <div className="mt-5 flex min-h-64 items-center justify-center rounded-lg border border-dashed border-border/50 bg-black/30 p-8 text-center">
            <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground">
              {labels.emptyResults}
            </p>
          </div>
        ) : (
          <>
            {batch.length > 0 && (
              <div className="mt-5 rounded-lg border border-border/60 p-4 text-xs leading-7">
                {batch.map((r, i) => (
                  <p key={r.suiteId}>
                    {cases[i].label} · A {r.candidateA.score}% · B{" "}
                    {r.candidateB.score}%
                  </p>
                ))}
                <strong>
                  {labels.average}{" "}
                  {(["candidateA", "candidateB"] as const)
                    .map(
                      (k) =>
                        k.slice(-1) +
                        " " +
                        Math.round(
                          batch.reduce((n, r) => n + r[k].score, 0) /
                            batch.length,
                        ) +
                        "%",
                    )
                    .join(" · ")}
                </strong>
              </div>
            )}
            <h3 className="mt-5 text-sm">{selected.label}</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <ScoreCard
                threshold={threshold}
                label={`${labels.candidate} A`}
                score={result.candidateA.score}
                winner={result.winner === "A"}
                winnerLabel={labels.winner}
              />
              <ScoreCard
                threshold={threshold}
                label={`${labels.candidate} B`}
                score={result.candidateB.score}
                winner={result.winner === "B"}
                winnerLabel={labels.winner}
              />
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              {l.threshold} {threshold}% · A{" "}
              {result.candidateA.score >= threshold ? labels.pass : labels.fail}{" "}
              · B{" "}
              {result.candidateB.score >= threshold ? labels.pass : labels.fail}
            </p>
            {result.winner === "tie" && (
              <p className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3 text-center font-mono text-xs text-primary">
                {labels.tie}
              </p>
            )}

            <div className="mt-5 overflow-x-auto rounded-lg border border-border/50">
              <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                <thead className="bg-card/70 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">{labels.test}</th>
                    <th className="px-4 py-3">{labels.candidate} A</th>
                    <th className="px-4 py-3">{labels.candidate} B</th>
                    <th className="px-4 py-3">{labels.weight}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.candidateA.tests.map((testA, index) => {
                    const testB = result.candidateB.tests[index];
                    return (
                      <tr
                        key={testA.id}
                        className="border-t border-border/40 text-muted-foreground"
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          {labels.testLabels[testA.id]}
                        </td>
                        <td className="px-4 py-3">
                          <TestStatus
                            passed={testA.passed}
                            detail={formatTestDetail(testA, labels)}
                            labels={labels}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <TestStatus
                            passed={testB.passed}
                            detail={formatTestDetail(testB, labels)}
                            labels={labels}
                          />
                        </td>
                        <td className="px-4 py-3 font-mono">{testA.weight}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {props.liveAvailable && (
              <LiveReview
                onComplete={(review, trace) => record([result], trace, review)}
                path="llm-evals/judge"
                lang={props.lang}
                payload={{ suiteId: selected.suiteId, candidateA, candidateB }}
                format={({ winner, reason }) => {
                  if (
                    typeof reason !== "string" ||
                    typeof winner !== "string" ||
                    !["A", "B", "tie"].includes(winner)
                  )
                    throw new Error();
                  return (
                    labels.judge +
                    " · " +
                    (winner === "tie" ? labels.draw : winner) +
                    " — " +
                    reason
                  );
                }}
              />
            )}
            <p className="mt-4 text-right font-mono text-[10px] text-muted-foreground">
              {result.meta.processingMs}ms · {labels.localMode}
            </p>
          </>
        )}
      </section>
      <DatasetPanel
        km={props.lang === "km"}
        threshold={threshold}
        key={dataset?.id}
        initial={dataset?.raw}
        record={(raw, data, trace) => {
          const title =
            props.lang === "km" ? "ទិន្នន័យផ្ទាល់ខ្លួន" : "Custom dataset";
          history.save({
            title,
            inputs: { dataset: raw, cases: [], selectedIndex: 0, threshold },
            output: data,
            summary: data.ranking
              .map((r) => r.model + " · " + r.mean + "%")
              .join("\n"),
            metrics: [
              [l.threshold, threshold + "%"],
              [l.cases, data.ids.length],
            ],
            stages: trace.stages,
          });
        }}
      />
      <RunHistory
        key={history.runs[0]?.id}
        lab="llm-evals"
        history={history}
        restore={(saved) => {
          reset();
          setThreshold(saved.threshold);
          if (saved.dataset !== undefined) {
            const raw = saved.dataset;
            setDataset((prev) => ({ raw, id: (prev?.id ?? 0) + 1 }));
            return;
          }
          setSelectedIndex(saved.selectedIndex);
          setCases((existing) =>
            existing.map((row) => ({
              ...row,
              ...saved.cases.find((c) => c.suiteId === row.suiteId),
            })),
          );
          document.getElementById("candidate-a")?.focus();
        }}
      />
    </div>
  );
}

function formatTestDetail(
  test: EvalTestResult,
  labels: Dictionary["labs"]["evals"],
): string {
  const { detail } = test;
  const template = labels.detailLabels[detail.code];

  if (detail.code === "missing" || detail.code === "found") {
    return `${template}: ${detail.values?.join(", ") ?? "—"}`;
  }
  if (detail.code === "character-count") {
    return `${detail.current}/${detail.limit} ${template}`;
  }
  return template;
}

function CandidateEditor(props: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { id, label, value, onChange } = props;
  return (
    <div>
      <label
        htmlFor={id}
        className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
      >
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        maxLength={3000}
        rows={8}
        className="mt-2 w-full resize-y rounded-lg border border-border/60 bg-background p-4 font-mono text-xs leading-6 text-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
      />
      <p className="mt-1 text-right font-mono text-[10px] text-muted-foreground">
        {value.length}/3,000
      </p>
    </div>
  );
}

function ScoreCard(props: {
  threshold: number;
  label: string;
  score: number;
  winner: boolean;
  winnerLabel: string;
}) {
  const { label, score, winner, winnerLabel } = props;
  return (
    <div
      className={`rounded-lg border p-5 ${
        winner
          ? "border-status-success/30 bg-status-success/5"
          : "border-border/50 bg-black/30"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-xs text-muted-foreground">{label}</p>
        {winner && (
          <span className="rounded-lg bg-status-success/10 px-2 py-1 font-mono text-[10px] text-status-success">
            {winnerLabel}
          </span>
        )}
      </div>
      <p className="mt-3 text-4xl font-bold text-foreground">{score}%</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
        <div
          className={`h-full rounded-full ${
            score >= props.threshold
              ? "bg-status-success"
              : score >= 50
                ? "bg-status-warning"
                : "bg-status-danger"
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function TestStatus(props: {
  passed: boolean;
  detail: string;
  labels: Dictionary["labs"]["evals"];
}) {
  const { passed, detail, labels } = props;
  return (
    <div>
      <span
        className={
          passed
            ? "font-mono text-status-success"
            : "font-mono text-status-danger"
        }
      >
        {passed ? `✓ ${labels.pass}` : `✕ ${labels.fail}`}
      </span>
      <p className="mt-1 text-[10px] text-muted-foreground">{detail}</p>
    </div>
  );
}
