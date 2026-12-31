"use client";
import { SchemaPanel, type SchemaInputs } from "./benchmark-panels";
import {
  RunHistory,
  startTrace,
  useRunHistory,
  usageMetrics,
  type Metric,
} from "./run-history";

import { useState } from "react";
import { useLabRequest } from "../lib/use-lab-request";
import { track } from "@vercel/analytics";
import { Check, CircleAlert, CircleCheck, Copy, Wrench } from "lucide-react";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { holdForSkeleton } from "@/features/labs/lib/hold-for-skeleton";
import type { ModelExtractionResult } from "@/features/labs/domain/model-extraction";
import {
  CONTACT_FIELDS,
  extractStructuredContact,
  validateContactJson,
  type StructuredContact,
  type StructuredOutputResult,
} from "@/features/labs/domain/structured-output";
import type { Dictionary } from "@/shared/i18n";

type Labels = Dictionary["labs"]["playground"];
type Status = "idle" | "loading" | "success";
type Mode = "rules" | "model";

interface ModelRun {
  result: ModelExtractionResult | null;
  error: string | null;
}

function sameValue(a: string | null, b: string | null) {
  return (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();
}

export function StructuredOutputLab(props: {
  labels: Labels;
  lang: string;
  alternate: string | null;
  liveAvailable: boolean;
}) {
  const { labels, liveAvailable, alternate } = props;
  const [custom, setCustom] = useState<{ value: SchemaInputs; id: number }>();
  const history = useRunHistory<{
    custom?: SchemaInputs;
    input: string;
    mode: Mode;
    compare: boolean;
    repair: boolean;
  }>(props.lang);
  const l = history.labels;
  const [repair, setRepair] = useState(true);
  const request = useLabRequest();
  const [compare, setCompare] = useState(false);
  const [extra, setExtra] = useState<ModelRun | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [mode, setMode] = useState<Mode>("rules");
  const [input, setInput] = useState(labels.presets[0].value);
  const [status, setStatus] = useState<Status>("idle");
  const [rules, setRules] = useState<StructuredOutputResult | null>(null);
  const [modelRun, setModelRun] = useState<ModelRun | null>(null);

  const [copied, setCopied] = useState(false);

  const modelResult = modelRun?.result ?? null;
  const shownData: StructuredContact | null =
    modelResult?.data ?? rules?.data ?? null;

  const expected = labels.presets.find(
    (p) => p.value === input.trim(),
  )?.expected;
  function accuracy(data: StructuredContact) {
    if (!expected) return null;
    const fields = CONTACT_FIELDS.filter((key) =>
      sameValue(expected[key], data[key]),
    );
    return (
      <span className="block">
        {fields.length}/4 ·{" "}
        {CONTACT_FIELDS.map((k) => (fields.includes(k) ? "✓ " : "✕ ") + k).join(
          " · ",
        )}
      </span>
    );
  }
  async function copyJson() {
    if (!shownData) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(shownData, null, 2));
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function reset() {
    request.cancel();
    setExtra(null);
    setCopied(false);
    setCopyFailed(false);
    setRules(null);
    setModelRun(null);
    setStatus("idle");
  }

  async function runExtraction() {
    if (!input.trim() || status === "loading") return;

    setStatus("loading");

    const trace = startTrace();
    const runModel = mode === "model";

    const signal = request.start();
    async function runLive(second: boolean): Promise<ModelRun> {
      try {
        const result = await request.postLab<ModelExtractionResult>(
          "structured-output/model",
          { input, compare: second, repair },
          signal,
          true,
          compare && alternate ? 2 : 1,
        );
        if (
          result.meta?.mode !== "live-model" ||
          !Array.isArray(result.attempts) ||
          !result.attempts.length ||
          !result.attempts.every(
            (a) =>
              typeof a.raw === "string" &&
              Array.isArray(a.issues) &&
              a.issues.every(
                (issue) =>
                  typeof issue?.code === "string" &&
                  (issue.field === undefined ||
                    typeof issue.field === "string"),
              ),
          ) ||
          typeof result.meta.model !== "string" ||
          !Number.isFinite(result.meta.totalTokens) ||
          !Number.isFinite(result.meta.totalMs) ||
          (result.meta.costUsd !== null &&
            !Number.isFinite(result.meta.costUsd)) ||
          !Array.isArray(result.missingFields) ||
          (result.data &&
            !validateContactJson(JSON.stringify(result.data), input).data)
        )
          throw new Error();
        request.accept(result);
        return { result, error: null };
      } catch (error) {
        const limited =
          error instanceof Error && ["rate", "budget"].includes(error.message);
        return {
          result: null,
          error: limited ? labels.limited : labels.modelError,
        };
      } finally {
        trace.mark(second ? (alternate ?? labels.model) : labels.model);
      }
    }
    const [baseline, primary, secondary] = await Promise.all([
      request
        .postLab<StructuredOutputResult>("structured-output", { input }, signal)
        .catch(() => null)
        .finally(() => trace.mark(labels.rules)),
      runModel ? runLive(false) : null,
      runModel && compare && alternate ? runLive(true) : null,
    ]);
    if (signal.aborted) return;
    const local =
      baseline?.meta?.mode === "local-demo" &&
      Array.isArray(baseline.validation?.missingFields) &&
      validateContactJson(JSON.stringify(baseline.data)).data
        ? baseline
        : extractStructuredContact(input.trim());
    if (local === baseline) request.accept(local);
    trace.mark(l.check);
    await holdForSkeleton(trace.started);
    if (signal.aborted) return;
    const data = primary?.result?.data ?? local.data;
    const metrics: Metric[] = [
      [
        l.fields,
        CONTACT_FIELDS.filter((key) => data[key] !== null).length + "/4",
      ],
    ];
    if (expected)
      metrics.push([
        labels.accuracy,
        CONTACT_FIELDS.filter((key) => sameValue(expected[key], data[key]))
          .length + "/4",
      ]);
    if (runModel) metrics.push([l.repair, repair ? l.enabled : l.disabled]);
    for (const run of [primary, secondary]) {
      if (!run) continue;
      if (!run.result) {
        metrics.push([
          run === secondary ? (alternate ?? labels.model) : labels.model,
          run.error ?? labels.modelError,
        ]);
        continue;
      }
      const { meta, attempts } = run.result;
      metrics.push(
        ...usageMetrics(
          {
            model: meta.model,
            tokens: meta.totalTokens,
            costUsd: meta.costUsd,
          },
          l,
        ),
        [l.attempts, attempts.length],
      );
    }
    history.save({
      title: runModel
        ? primary?.result?.data
          ? labels.modeModel
          : l.fallback
        : labels.modeRules,
      inputs: { input, mode, compare: runModel && compare, repair },
      summary: CONTACT_FIELDS.map(
        (field) => field + " · " + (data[field] ?? "—"),
      ).join("\n"),
      output: { rules: local, primary, secondary, expected },
      metrics,
      stages: trace.stages,
    });
    setRules(local);
    setModelRun(primary);
    setExtra(secondary);
    setStatus("success");
    track("lab_run", { lab: "structured-output", mode });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="rounded-lg border border-border/60 bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              01 / {labels.inputLabel}
            </p>
            <h2 className="mt-2 text-lg font-semibold text-foreground">
              {labels.inputHeading}
            </h2>
          </div>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-[10px] ${
              mode === "model"
                ? "border-primary/25 bg-primary/5 text-primary"
                : "border-status-success/25 bg-status-success/5 text-status-success"
            }`}
          >
            {mode === "model" ? labels.hybridMode : labels.localMode}
          </span>
        </div>

        {liveAvailable && (
          <fieldset className="mt-5">
            <legend className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {labels.modeLabel}
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["model", labels.modeModel, labels.modeModelHint],
                  ["rules", labels.modeRules, labels.modeRulesHint],
                ] as const
              ).map(([value, title, hint]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => {
                    if (mode === value) return;
                    setMode(value);
                    reset();
                  }}
                  className={`min-h-11 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    mode === value
                      ? "border-primary/50 bg-primary/5"
                      : "border-border/60 bg-background hover:border-primary/30"
                  }`}
                >
                  <span
                    className={`block text-sm font-semibold ${mode === value ? "text-primary" : "text-foreground"}`}
                  >
                    {title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {hint}
                  </span>
                </button>
              ))}
            </div>
            {mode === "model" && (
              <details className="mt-3 text-xs text-muted-foreground">
                <summary className="cursor-pointer leading-7 text-primary">
                  {l.advanced}
                </summary>
                <label className="flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={repair}
                    onChange={(e) => {
                      reset();
                      setRepair(e.target.checked);
                    }}
                  />
                  {l.repair}
                </label>
                {alternate && (
                  <label className="mt-3 flex min-h-11 items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={compare}
                      onChange={(e) => {
                        reset();
                        setCompare(e.target.checked);
                      }}
                    />
                    {labels.compareExtra} {alternate}
                  </label>
                )}
              </details>
            )}
          </fieldset>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {labels.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setInput(preset.value);
                reset();
              }}
              className="min-h-11 rounded-lg border border-border/60 bg-background px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label
          htmlFor="lab-input"
          className="mt-6 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
        >
          {labels.inputLabel}
        </label>
        <textarea
          id="lab-input"
          value={input}
          onChange={(event) => {
            reset();
            setInput(event.currentTarget.value);
          }}
          maxLength={2000}
          rows={9}
          className="mt-2 w-full resize-y rounded-lg border border-border/60 bg-background p-4 text-sm leading-relaxed text-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
        />
        <div className="mt-2 flex items-center justify-between gap-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {mode === "model" ? labels.privacyModel : labels.privacy}
          </p>
          <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
            {input.length}/2,000
          </span>
        </div>

        <button
          type="button"
          disabled={!input.trim() || status === "loading"}
          onClick={runExtraction}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 btn-fx btn-fx-primary rounded-lg bg-primary-fill px-5 font-mono text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden>▸</span>
          {status === "loading" ? labels.running : labels.run}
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
        className="technical-palette min-w-0 rounded-lg border border-border/60 bg-technical-surface p-5 sm:p-6"
      >
        <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
          02 / output.json
        </p>
        <h2 className="mt-2 text-lg font-semibold text-foreground">
          {labels.outputHeading}
        </h2>

        {status === "loading" ? (
          <OutputSkeleton />
        ) : status === "success" && rules ? (
          <>
            {modelRun?.error && (
              <p className="mt-5 flex items-start gap-2 rounded-lg border border-status-warning/20 bg-status-warning/5 p-3 text-xs text-status-warning">
                <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
                {modelRun.error}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <OutcomeBadge labels={labels} rules={rules} model={modelResult} />
              <span className="font-mono text-[10px] text-muted-foreground">
                {modelResult
                  ? `${modelResult.meta.model} · ${modelResult.meta.totalMs}ms · ${modelResult.meta.totalTokens} ${labels.tokens}`
                  : `${rules.meta.processingMs}ms · ${rules.meta.detectedLanguage.toUpperCase()}`}
              </span>
              {shownData && (
                <button
                  type="button"
                  onClick={copyJson}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background px-2.5 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {copied ? (
                    <Check className="size-3 text-status-success" aria-hidden />
                  ) : (
                    <Copy className="size-3" aria-hidden />
                  )}
                  {copied ? labels.copied : labels.copyJson}
                </button>
              )}
            </div>

            {copyFailed && <p role="alert">{labels.copyFailed}</p>}
            {modelResult && !modelResult.data && (
              <p className="mt-3 text-xs text-status-warning">
                {labels.fallback}
              </p>
            )}
            <pre className="mt-4 overflow-x-auto rounded-lg border border-border/50 bg-black p-4 text-xs leading-6 text-emerald-300">
              <code>
                {shownData
                  ? JSON.stringify(shownData, null, 2)
                  : (modelResult?.attempts.at(-1)?.raw ?? "")}
              </code>
            </pre>

            {(() => {
              const missing = modelResult?.data
                ? modelResult.missingFields
                : rules.validation.missingFields;
              return shownData && missing.length > 0 ? (
                <div className="mt-4 rounded-lg border border-status-warning/20 bg-status-warning/5 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-status-warning">
                    {labels.missingFields}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {missing.join(", ")}
                  </p>
                </div>
              ) : null;
            })()}

            {expected && (
              <div className="mt-4 rounded-lg border border-border/60 p-3 text-xs leading-6">
                <strong>{labels.accuracy}</strong>
                <p className="mt-2 text-muted-foreground">
                  {labels.rules}
                  {accuracy(rules.data)}
                </p>
                {[modelResult, extra?.result].map(
                  (r) =>
                    r?.data && (
                      <p key={r.meta.model} className="mt-2 wrap-anywhere">
                        {r.meta.model}
                        {accuracy(r.data)}
                      </p>
                    ),
                )}
              </div>
            )}
            {modelResult?.meta.costUsd != null && (
              <p className="mt-3 text-xs">
                {labels.cost} · ${modelResult.meta.costUsd.toFixed(6)}
              </p>
            )}
            {modelResult && (
              <>
                <ValidationTrace labels={labels} result={modelResult} />
                <Comparison
                  labels={labels}
                  rules={rules.data}
                  model={modelResult.data}
                />
              </>
            )}
            {extra && (
              <div className="mt-6 border-t border-border/50 pt-4 text-xs">
                <strong className="wrap-anywhere">{alternate}</strong>
                {extra.error && (
                  <p className="text-status-warning">{extra.error}</p>
                )}
                {extra.result && (
                  <>
                    <p className="mt-2 text-muted-foreground">
                      {extra.result.meta.totalMs}ms ·{" "}
                      {extra.result.meta.totalTokens} {labels.tokens}{" "}
                      {extra.result.meta.costUsd != null &&
                        ` · ${labels.cost} $${extra.result.meta.costUsd.toFixed(6)}`}
                    </p>
                    <ValidationTrace labels={labels} result={extra.result} />
                    <Comparison
                      labels={labels}
                      rules={rules.data}
                      model={extra.result.data}
                    />
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="mt-5 flex min-h-64 items-center justify-center rounded-lg border border-dashed border-border/50 bg-black/30 p-8 text-center">
            <p className="max-w-xs font-mono text-xs leading-relaxed text-muted-foreground">
              {labels.emptyOutput}
            </p>
          </div>
        )}

        <div className="mt-5 border-t border-border/40 pt-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {labels.schema}
          </p>
          <code className="mt-2 block text-xs leading-6 text-primary">
            name: string | null · email: email | null · service: enum | null ·
            urgency: high | normal | low | null
          </code>
        </div>
      </section>
      <SchemaPanel
        km={props.lang === "km"}
        key={custom?.id}
        initial={custom?.value}
        record={(custom, data, trace) => {
          const title =
            props.lang === "km" ? "គ្រោង JSON" : "Custom JSON schema";
          const score =
            data.fields.filter((f) => f.match).length +
            "/" +
            data.fields.length;
          history.save({
            title,
            inputs: {
              custom,
              input: "",
              mode: "rules",
              compare: false,
              repair: true,
            },
            output: data,
            metrics: [[labels.accuracy, score]],
            summary: data.issues.join("\n") || score,
            stages: trace.stages,
          });
        }}
      />
      <RunHistory
        key={history.runs[0]?.id}
        lab="structured-output"
        history={history}
        restore={(saved) => {
          reset();
          if (saved.custom) {
            const value = saved.custom;
            setCustom((prev) => ({ value, id: (prev?.id ?? 0) + 1 }));
            return;
          }
          setMode(liveAvailable ? saved.mode : "rules");
          setInput(saved.input);
          setCompare(!!alternate && saved.compare);
          setRepair(saved.repair);
          document.getElementById("lab-input")?.focus();
        }}
      />
    </div>
  );
}

function OutputSkeleton() {
  return (
    <div className="mt-5" aria-hidden>
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-6 w-24 rounded-lg" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="mt-4 space-y-2 rounded-lg border border-border/50 bg-black p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-3"
            style={{ width: `${80 - (i % 3) * 18}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function OutcomeBadge(props: {
  labels: Labels;
  rules: StructuredOutputResult;
  model: ModelExtractionResult | null;
}) {
  const { labels, rules, model } = props;
  const [tone, text] = model
    ? model.outcome === "failed"
      ? ["danger", labels.failedValidation]
      : model.outcome === "repaired"
        ? ["warning", labels.repaired]
        : model.missingFields.length
          ? ["warning", labels.incomplete]
          : ["success", labels.valid]
    : rules.validation.valid
      ? ["success", labels.valid]
      : ["warning", labels.incomplete];

  const toneClass = {
    success: "border-status-success/25 bg-status-success/5 text-status-success",
    warning: "border-status-warning/25 bg-status-warning/5 text-status-warning",
    danger: "border-status-danger/25 bg-status-danger/5 text-status-danger",
  }[tone];

  return (
    <span
      className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] ${toneClass}`}
    >
      {text}
    </span>
  );
}

function ValidationTrace(props: {
  labels: Labels;
  result: ModelExtractionResult;
}) {
  const { labels, result } = props;
  return (
    <div className="mt-5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {labels.trace}
      </p>
      <ol className="mt-2 space-y-2">
        {result.attempts.map((attempt) => {
          const passed = attempt.issues.length === 0;
          const Icon = passed
            ? CircleCheck
            : attempt.attempt > 1
              ? Wrench
              : CircleAlert;
          return (
            <li
              key={attempt.attempt}
              className="rounded-lg border border-border/50 bg-black/30 p-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Icon
                  aria-hidden
                  className={`size-3.5 ${passed ? "text-status-success" : "text-status-warning"}`}
                />
                <span className="font-semibold text-foreground">
                  {labels.attempt} {attempt.attempt}
                </span>
                <span className="text-muted-foreground">
                  {passed ? labels.attemptValid : labels.failedValidation}
                </span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                  {attempt.latencyMs}ms · {attempt.tokens} {labels.tokens}
                </span>
              </div>
              {!passed && (
                <>
                  <ul className="mt-2 space-y-1 pl-5 text-xs text-status-warning">
                    {attempt.issues.map((issue, index) => (
                      <li key={index} className="list-disc">
                        {labels.issues[issue.code]}
                        {issue.field && (
                          <code className="ml-1.5 text-muted-foreground">
                            {issue.field}
                          </code>
                        )}
                      </li>
                    ))}
                  </ul>
                  <pre className="mt-2 max-h-32 overflow-auto rounded border border-border/40 bg-black p-2 text-[11px] leading-5 text-muted-foreground">
                    <code>{attempt.raw || "(empty)"}</code>
                  </pre>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Comparison(props: {
  labels: Labels;
  rules: StructuredContact;
  model: StructuredContact | null;
}) {
  const { labels, rules, model } = props;
  if (!model) return null;
  const differing = CONTACT_FIELDS.filter(
    (field) => !sameValue(rules[field], model[field]),
  ).length;

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {labels.comparison}
        </p>
        <p className="font-mono text-[10px] text-muted-foreground">
          {labels.comparisonSummary.replace("{count}", String(differing))}
        </p>
      </div>
      <div className="mt-2 overflow-x-auto rounded-lg border border-border/50">
        <table className="w-full min-w-[22rem] text-left text-xs">
          <thead className="bg-black/40 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {labels.field}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {labels.rules}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {labels.model}
              </th>
              <th scope="col" className="sr-only">
                {labels.agree}
              </th>
            </tr>
          </thead>
          <tbody>
            {CONTACT_FIELDS.map((field) => {
              const agree = sameValue(rules[field], model[field]);
              return (
                <tr key={field} className="border-t border-border/40 align-top">
                  <th
                    scope="row"
                    className="px-3 py-2 font-mono font-medium text-primary/80"
                  >
                    {field}
                  </th>
                  <td className="break-all px-3 py-2 text-muted-foreground">
                    {rules[field] ?? <span className="opacity-50">null</span>}
                  </td>
                  <td
                    className={`break-all px-3 py-2 ${agree ? "text-muted-foreground" : "font-medium text-foreground"}`}
                  >
                    {model[field] ?? <span className="opacity-50">null</span>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <span
                      className={`font-mono text-[10px] ${agree ? "text-status-success" : "text-status-warning"}`}
                    >
                      {agree ? labels.agree : labels.differ}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
