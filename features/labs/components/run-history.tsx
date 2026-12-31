"use client";

import { useSyncExternalStore, useRef, useState } from "react";
import { Download, History, RotateCcw, Trash2 } from "lucide-react";

import { useSession, type Policy } from "../lib/session";
import { VersionLibrary, downloadFile } from "./version-library";
import { RunControls } from "./run-controls";
const copy = {
  en: {
    title: "Run history",
    empty: "Complete a run to inspect its timing and compare results.",
    privacy:
      "The last 10 runs stay on this page until you leave or reload. Downloads include your inputs and results.",
    clear: "Clear history",
    download: "Export JSON",
    restore: "Restore inputs",
    details: "Inputs and results",
    compare: "Compare with",
    single: "No comparison",
    run: "Run",
    elapsed: "Elapsed",
    timeline: "Timeline",
    parallel:
      "Times are measured from the start of the run. Parallel steps can overlap.",
    tokens: "Tokens",
    cost: "Estimated cost",
    model: "Model",
    advanced: "Advanced settings",
    repair: "Allow one repair attempt",
    threshold: "Passing score",
    passed: "Passed",
    snapshot: "Save current policy",
    policy: "Policy",
    ranking: "Ranking",
    pack: "Context assembly",
    search: "Retrieval",
    review: "Model review",
    answer: "Cited answer",
    fields: "Fields filled",
    attempts: "Attempts",
    sources: "Sources",
    cases: "Cases",
    fallback: "Rules fallback",
    check: "Validation",
    score: "Score",
    mode: "Mode",
    disabled: "Off",
    enabled: "On",
  },
  km: {
    title: "ប្រវត្តិដំណើរការ",
    empty: "ដំណើរការម្តង ដើម្បីពិនិត្យពេលវេលា និងប្រៀបធៀបលទ្ធផល។",
    privacy:
      "លទ្ធផលចុងក្រោយ ១០ រក្សាទុកលើទំព័រនេះរហូតដល់អ្នកចាកចេញ ឬផ្ទុកឡើងវិញ។ ឯកសារទាញយកមានទិន្នន័យបញ្ចូល និងលទ្ធផលរបស់អ្នក។",
    clear: "សម្អាតប្រវត្តិ",
    download: "ទាញយក JSON",
    restore: "ស្ដារទិន្នន័យបញ្ចូល",
    details: "ទិន្នន័យបញ្ចូល និងលទ្ធផល",
    compare: "ប្រៀបធៀបជាមួយ",
    single: "មិនប្រៀបធៀប",
    run: "ដំណើរការ",
    elapsed: "រយៈពេល",
    timeline: "លំដាប់ពេលវេលា",
    parallel:
      "ពេលវេលាគិតចាប់ពីពេលចាប់ផ្តើម។ ជំហានខ្លះអាចដំណើរការក្នុងពេលតែមួយ។",
    tokens: "ថូខិន",
    cost: "តម្លៃប៉ាន់ស្មាន",
    model: "ម៉ូដែល",
    advanced: "ការកំណត់កម្រិតខ្ពស់",
    repair: "អនុញ្ញាតឱ្យជួសជុលមួយដង",
    threshold: "ពិន្ទុជាប់",
    passed: "ជាប់",
    snapshot: "រក្សាទុកការកំណត់បច្ចុប្បន្ន",
    policy: "ការកំណត់",
    ranking: "ការរៀបលំដាប់",
    pack: "ការប្រមូលបរិបទ",
    search: "ការស្វែងរក",
    review: "មតិពីម៉ូដែល",
    answer: "ចម្លើយមានប្រភព",
    fields: "ទិន្នន័យដែលបានបំពេញ",
    attempts: "ចំនួនការសាកល្បង",
    sources: "ប្រភព",
    cases: "ករណី",
    fallback: "លទ្ធផលតាមច្បាប់",
    check: "ការផ្ទៀងផ្ទាត់",
    score: "ពិន្ទុ",
    mode: "របៀប",
    disabled: "បិទ",
    enabled: "បើក",
  },
};

type Stage = { label: string; endMs: number };
export function startTrace() {
  const started = performance.now();
  const stages: Stage[] = [];
  function mark(label: string) {
    stages.push({
      label,
      endMs: Math.round((performance.now() - started) * 100) / 100,
    });
  }
  return { started, mark, stages };
}
export type Metric = [label: string, value: string | number];
export function usageMetrics(usage: unknown, l: typeof copy.en): Metric[] {
  if (!usage || typeof usage !== "object") return [];
  const metrics: Metric[] = [];
  if ("model" in usage && typeof usage.model === "string")
    metrics.push([l.model, usage.model]);
  if ("tokens" in usage && typeof usage.tokens === "number")
    metrics.push([l.tokens, usage.tokens]);
  return metrics;
}
interface Snapshot<T> {
  policy?: Policy;
  title: string;
  inputs: T;
  output: unknown;
  summary: string;
  metrics: Metric[];
  stages: Stage[];
}
export type Run<T> = Snapshot<T> & { id: number; timestamp: string };

// Older IndexedDB snapshots included billing fields and deployment IDs.
// Migrate only the copy loaded into history, preserving user inputs and scores.
function publicSnapshot<T>(snapshot: Snapshot<T>): Snapshot<T> {
  const aliases = new Map<string, string>();
  function clean(value: unknown): unknown {
    if (!value || typeof value !== "object") return value;
    if (Array.isArray(value)) return value.map(clean);
    if (
      "model" in value &&
      typeof value.model === "string" &&
      "costUsd" in value
    ) {
      const alias =
        aliases.get(value.model) ?? (aliases.size ? "Model B" : "Model A");
      aliases.set(value.model, alias);
      const result: Record<string, unknown> = { ...value, model: alias };
      delete result.costUsd;
      return result;
    }
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, clean(v)]),
    );
  }
  const output = clean(snapshot.output);
  const privateLabels = new Set([
    copy.en.cost,
    copy.km.cost,
    "New cost",
    "ចំណាយថ្មី",
    "Provider retries",
    "ការសាកល្បងឡើងវិញ",
  ]);
  return {
    ...snapshot,
    output,
    metrics: snapshot.metrics
      .filter(([key]) => !privateLabels.has(key))
      .map(([key, value]) => [
        aliases.get(key) ?? key,
        typeof value === "string" ? (aliases.get(value) ?? value) : value,
      ]),
    stages: snapshot.stages.map((stage) => ({
      ...stage,
      label: aliases.get(stage.label) ?? stage.label,
    })),
  };
}

export function useRunHistory<T>(lang: string) {
  const session = useSession();
  const stats = useSyncExternalStore(
    session.subscribe,
    session.stats,
    session.stats,
  );
  const policy = useSyncExternalStore(
    session.subscribe,
    session.policy,
    session.policy,
  );
  const [runs, setRuns] = useState<Run<T>[]>([]);
  const next = useRef(0);
  function save(snapshot: Snapshot<T>) {
    if ("timestamp" in snapshot) snapshot = publicSnapshot(snapshot);
    const latest = session.stats();
    const metrics = [...snapshot.metrics];
    if (!("timestamp" in snapshot)) {
      const km = lang === "km";
      if (latest.hits > stats.hits)
        metrics.push([
          km ? "ការប្រើលទ្ធផលដដែល" : "Cache hits",
          latest.hits - stats.hits,
        ]);
    }
    const run = {
      policy,
      ...snapshot,
      metrics,
      id: ++next.current,
      timestamp:
        "timestamp" in snapshot && typeof snapshot.timestamp === "string"
          ? snapshot.timestamp
          : new Date().toISOString(),
    };
    setRuns((prev) => [run, ...prev].slice(0, 10));
  }
  return {
    runs,
    save,
    stats,
    session,
    policy,
    clear: () => {
      setRuns([]);
      session.reset();
    },
    labels: lang === "km" ? copy.km : copy.en,
    lang,
  };
}

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border/60 px-3 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary";
export function RunHistory<T>({
  history,
  lab,
  restore,
}: {
  history: ReturnType<typeof useRunHistory<T>>;
  lab: string;
  restore: (inputs: T) => void;
}) {
  const { labels: l, runs, lang, stats } = history;
  const km = lang === "km";
  const average =
    runs.reduce((sum, run) => sum + (run.stages.at(-1)?.endMs ?? 0), 0) /
    Math.max(1, runs.length);
  const totals: Metric[] = [
    [
      km ? "រយៈពេលមធ្យម" : "Mean run time",
      runs.length ? average.toFixed(1) + " ms" : "—",
    ],
    [km ? "ការប្រើលទ្ធផលដដែល" : "Cache hits", stats.hits],
  ];
  if (stats.requests)
    totals.push(
      [km ? "សំណើ API" : "API requests", stats.requests],
      [km ? "សំណើបរាជ័យ" : "Failed requests", stats.errors],
      [km ? "ការហៅម៉ូដែល" : "Model calls", stats.calls],
      [l.tokens, stats.tokens],
      [
        km ? "អត្រាសំណើជោគជ័យ" : "API success",
        stats.requests
          ? Math.round(
              (100 * (stats.requests - stats.errors)) / stats.requests,
            ) + "%"
          : "—",
      ],
      [
        km ? "ពេលទទួលបឋមកថាចុងក្រោយ" : "Last response headers",
        stats.first ? Math.round(stats.first) + " ms" : "—",
      ],
      [
        km ? "រយៈពេលសំណើចុងក្រោយ" : "Last request",
        stats.requests ? Math.round(stats.ms) + " ms" : "—",
      ],
      [
        km ? "ស្ថានភាពម៉ូដែលចុងក្រោយ" : "Last model status",
        stats.live === "ok"
          ? km
            ? "ជោគជ័យ"
            : "Available"
          : stats.live === "limited"
            ? km
              ? "ដល់កម្រិត"
              : "Limited"
            : stats.live === "error"
              ? km
                ? "បរាជ័យ"
                : "Failed"
              : "—",
      ],
    );
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(0);
  const current = runs.find((r) => r.id === first) ?? runs[0];
  const comparison = runs.find((r) => r.id === second && r !== current);
  const selected = comparison ? [current, comparison] : [current];
  const scale = Math.max(
    1,
    ...selected.map((run) => run?.stages.at(-1)?.endMs ?? 0),
  );
  function download() {
    downloadFile(lab + "-" + selected.map((r) => r.id).join("-"), {
      version: 1,
      lab,
      lang,
      runs: selected,
    });
  }
  return (
    <section
      aria-label={l.title}
      className="col-span-full mt-6 min-w-0 rounded-lg border border-border/60 bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <History size={17} aria-hidden className="text-primary" />
          {l.title}
          <span
            className="font-mono text-xs text-muted-foreground"
            aria-live="polite"
          >
            {runs.length}/10
          </span>
        </h2>
        {(current || stats.requests > 0) && (
          <div className="flex flex-wrap gap-2">
            {current && (
              <button type="button" className={button} onClick={download}>
                <Download size={14} aria-hidden />
                {l.download}
              </button>
            )}
            <button
              type="button"
              className={button}
              onClick={() => {
                history.clear();
                setFirst(0);
                setSecond(0);
              }}
            >
              <Trash2 size={14} aria-hidden />
              {l.clear}
            </button>
          </div>
        )}
      </div>
      <p className="mt-2 text-xs leading-6 text-muted-foreground">
        {current ? l.privacy : l.empty}
      </p>
      <RunControls km={km} policy={history.policy} />
      <VersionLibrary
        lab={lab}
        lang={lang}
        current={current}
        restore={restore}
        load={(run) => history.save(run)}
      />
      {(current || stats.requests > 0) && (
        <div className="mt-4 rounded-lg border border-border/50 bg-secondary/30 p-4">
          <p className="text-xs font-semibold">
            {km ? "ស្ថិតិទំព័រ" : "Page metrics"}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {totals.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-mono text-sm">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            {km
              ? "រយៈពេលមធ្យមគិតតាមប្រវត្តិ។ ការប្រើប្រាស់គិតតាមសំណើដែលបានទទួលលទ្ធផលតាំងពីសម្អាតចុងក្រោយ។"
              : "Mean time covers saved runs. Usage counts completed requests since the last reset."}{" "}
            {stats.hits > 0 &&
              (km
                ? "ការប្រើលទ្ធផលដដែលមិនហៅម៉ូដែលម្ដងទៀតទេ។ "
                : "Reused results avoid another model call. ")}
            {stats.issue === "timeout" &&
              (km
                ? "អស់ពេល។ បង្កើនពេលរង់ចាំ ឬកាត់បន្ថយទិន្នន័យ។ "
                : "Timed out. Increase the timeout or shorten the input. ")}
          </p>
        </div>
      )}
      {current && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[false, true].map((other) => (
              <label
                key={String(other)}
                className="min-w-0 text-xs text-muted-foreground"
              >
                {other ? l.compare : l.run}
                <select
                  aria-label={other ? l.compare : l.run}
                  className="mt-2 block min-h-11 w-full min-w-0 truncate rounded-lg border border-border/60 bg-background px-3 text-sm text-foreground"
                  value={other ? (comparison?.id ?? 0) : current.id}
                  disabled={other && runs.length < 2}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    if (other) setSecond(id);
                    else {
                      setFirst(id);
                      if (id === second) setSecond(current.id);
                    }
                  }}
                >
                  {other && <option value={0}>{l.single}</option>}
                  {runs
                    .filter((r) => !other || r !== current)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        #{r.id} · {r.title} ·{" "}
                        {new Date(r.timestamp).toLocaleTimeString(lang)}
                      </option>
                    ))}
                </select>
              </label>
            ))}
          </div>
          <div
            className={comparison ? "mt-4 grid gap-4 md:grid-cols-2" : "mt-4"}
          >
            {selected.map((run) => {
              const ms = run.stages.at(-1)?.endMs ?? 0;
              return (
                <article
                  key={run.id}
                  className="min-w-0 rounded-lg border border-border/50 bg-background p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="wrap-anywhere text-sm font-semibold">
                      #{run.id} · {run.title}
                    </h3>
                    <button
                      type="button"
                      className={button}
                      onClick={() => {
                        if (run.policy)
                          history.session.configure({
                            budget: run.policy.budget,
                            cap: run.policy.cap,
                            timeout: run.policy.timeout,
                          });
                        restore(run.inputs);
                      }}
                    >
                      <RotateCcw size={14} aria-hidden />
                      {l.restore}
                    </button>
                  </div>
                  <p className="mt-3 whitespace-pre-line wrap-anywhere text-xs leading-6 text-muted-foreground">
                    {run.summary}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-4 border-y border-border/50 py-4">
                    {(
                      [[l.elapsed, ms + " ms"], ...run.metrics] as Metric[]
                    ).map(([key, value], index) => (
                      <div key={index} className="min-w-0">
                        <dt className="text-xs text-muted-foreground">{key}</dt>
                        <dd className="mt-1 wrap-anywhere font-mono text-sm text-foreground">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <h4 className="mt-4 text-xs font-semibold">{l.timeline}</h4>
                  <ol className="mt-3 space-y-3">
                    {run.stages.map(({ label, endMs }, i) => (
                      <li key={i}>
                        <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                          <span className="wrap-anywhere">{label}</span>
                          <span className="shrink-0 font-mono">{endMs} ms</span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: (100 * endMs) / scale + "%" }}
                          />
                        </div>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    {l.parallel}
                  </p>
                  <details className="mt-4 border-t border-border/50 pt-3">
                    <summary className="cursor-pointer text-xs leading-6 text-primary">
                      {l.details}
                    </summary>
                    <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-black p-3 font-mono text-xs leading-6 wrap-anywhere text-emerald-300">
                      {JSON.stringify(
                        {
                          inputs: run.inputs,
                          policy: run.policy,
                          output: run.output,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  </details>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
