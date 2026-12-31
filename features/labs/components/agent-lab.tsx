"use client";
import { useState } from "react";
import { track } from "@vercel/analytics";
import {
  validAgentRun,
  localResearch,
  type AgentRun,
} from "../domain/experiments";

import {
  RunHistory,
  startTrace,
  usageMetrics,
  useRunHistory,
} from "./run-history";
import { experimentCopy } from "./experiment-copy";
import {
  Controls,
  useExperiment,
  chip,
  editor,
  panel,
  report,
  type LabProps,
} from "./experiment-controls";

type Inputs = {
  goal: string;
  live: boolean;
  limit: number;
  steps: number;
  approval: boolean;
};
type Result = AgentRun & { warning?: string };
export function AgentLab(props: LabProps) {
  const c = experimentCopy[props.lang];
  const history = useRunHistory<Inputs>(props.lang);
  const {
    inputs,
    result,
    pending,
    update: patch,
    start,
    finish,
    postLab,
  } = useExperiment<Inputs, Result>({
    goal: c.agentPresets[0][1],
    limit: 2,
    steps: 3,
    approval: false,
    live: false,
  });
  const [review, setReview] = useState(false);
  function update(value: Partial<Inputs>) {
    setReview(false);
    patch(value);
  }
  const { goal, limit, live, steps } = inputs;
  const km = props.lang === "km";
  const plan = [c.search, c.read, c.answer].slice(0, steps);
  async function run() {
    if (inputs.approval && !review) {
      setReview(true);
      return;
    }
    setReview(false);
    const signal = start();
    const trace = startTrace();
    function local() {
      return history.session.local(
        JSON.stringify(["local", goal, limit, steps]),
        () =>
          localResearch(goal.trim(), limit, (key) => trace.mark(c[key]), steps),
      );
    }
    let data: Result;
    if (live) {
      try {
        data = await postLab<AgentRun>(
          "ai-agent",
          { goal, limit, steps, lang: props.lang },
          signal,
          true,
        );
        if (signal.aborted) return;
        if (!validAgentRun(data, limit) || !data.stages) throw new Error();
        history.session.accept(data);
        if (history.session.stats().hits === history.stats.hits)
          for (const stage of data.stages)
            trace.stages.push({ label: c[stage.action], endMs: stage.endMs });
      } catch (error) {
        if (signal.aborted) return;
        trace.mark(c.live);
        data = {
          ...local(),
          warning:
            (error instanceof Error &&
            ["budget", "rate"].includes(error.message)
              ? c.limited + " "
              : "") + c.fallback,
        };
      }
    } else data = local();
    trace.mark(history.labels.check);
    finish(data);
    history.save({
      title: data.warning ? history.labels.fallback : live ? c.live : c.local,
      inputs,
      output: data,
      summary: data.answer ?? c.empty,
      metrics: [
        [km ? "ជំហានអតិបរមា" : "Step limit", steps],
        [c.limit, limit],
        [c.matches, data.matches.length],
        [history.labels.sources, data.sources.length],
        ...usageMetrics(data.usage, history.labels),
      ],
      stages: trace.stages,
    });
    track("lab_run", { lab: "ai-agent", live });
  }
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          className={panel}
          onSubmit={(event) => {
            event.preventDefault();
            if (live) return;
            if (goal.trim() && !pending) void run();
          }}
        >
          <p className="font-mono text-xs text-primary">01 / {c.tools}</p>
          <h2 className="mt-2 text-lg font-semibold">
            <label htmlFor="agent-goal">{c.goal}</label>
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {c.agentPresets.map(([label, value]) => (
              <button
                type="button"
                key={label}
                className={chip}
                aria-pressed={value === goal}
                onClick={() => update({ goal: value })}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea
            id="agent-goal"
            className={editor}
            value={goal}
            rows={5}
            maxLength={300}
            onChange={(e) => update({ goal: e.target.value })}
          />
          <label className="mt-4 block text-sm">
            {c.limit} · {limit}
            <input
              className="block min-h-10 w-full accent-primary"
              type="range"
              min={1}
              max={3}
              value={limit}
              onChange={(e) => update({ limit: Number(e.target.value) })}
            />
          </label>
          <details className="mt-4 text-sm" open={review || undefined}>
            <summary className="cursor-pointer text-primary">
              {km ? "ផែនការ និងការអនុម័ត" : "Plan and approval"}
            </summary>
            <label className="mt-3 block">
              {km ? "ជំហានអតិបរមា" : "Step limit"} · {steps}
              <input
                type="range"
                className="block w-full min-h-11 accent-primary"
                min={1}
                max={3}
                value={steps}
                onChange={(e) => update({ steps: Number(e.target.value) })}
              />
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={inputs.approval}
                onChange={(e) => update({ approval: e.target.checked })}
              />
              {km ? "ពិនិត្យមុនដំណើរការ" : "Review before execution"}
            </label>
          </details>
          <p className="mt-2 text-xs leading-6">{plan.join(" → ")}</p>
          {review && (
            <div
              role="status"
              className="my-2 rounded-lg bg-secondary p-3 text-sm wrap-anywhere"
            >
              {live ? c.live : c.local} · {goal} · {c.limit} {limit}
              <button
                type="button"
                className={chip + " block"}
                onClick={() => setReview(false)}
              >
                {c.cancel}
              </button>
            </div>
          )}
          <Controls
            onLiveRun={run}
            previewOnly={inputs.approval && !review}
            {...props}
            live={live}
            pending={pending}
            disabled={!goal.trim()}
            submit={
              inputs.approval && !review && live
                ? km
                  ? "ពិនិត្យផែនការ"
                  : "Review plan"
                : review
                  ? km
                    ? "អនុម័ត ហើយដំណើរការ"
                    : "Approve and run"
                  : c.agentRun
            }
            toggle={(value) => update({ live: value })}
            cancel={() => update({})}
            description={live ? c.agentLive : c.agentLocal}
          />
        </form>
        <section className={report} aria-live="polite">
          <p className="font-mono text-xs text-primary">02 / {c.trace}</p>
          <h2 className="mt-2 text-lg font-semibold">{c.answer}</h2>
          {!result ? (
            <p className="mt-5 grid min-h-64 place-items-center rounded-lg border border-dashed border-border/50 bg-black/30 p-6 text-center text-sm text-muted-foreground">
              {pending ? c.pending : c.agentEmpty}
            </p>
          ) : (
            <>
              {result.warning && (
                <p role="alert" className="mt-4 text-sm text-status-warning">
                  {result.warning}
                </p>
              )}
              <p className="mt-4 whitespace-pre-wrap wrap-anywhere text-sm leading-7">
                {result.answer ??
                  (steps < 3 && result.matches.length
                    ? km
                      ? "បានឈប់តាមកម្រិតជំហាន។"
                      : "Stopped at the selected step."
                    : c.empty)}
              </p>
              <ol className="mt-5 space-y-3 text-xs leading-6">
                <li className="rounded-lg border border-border/60 bg-black/30 p-4">
                  <strong className="text-primary">01 · {c.search}</strong>
                  <p className="wrap-anywhere">{result.query}</p>
                  <p className="my-2 text-muted-foreground">
                    {live && !result.warning ? c.modelChoice : c.localChoice}
                  </p>
                  {result.matches.map((m) => (
                    <p
                      key={m.id}
                      className="flex justify-between gap-2 text-muted-foreground"
                    >
                      <span>
                        {m.title}{" "}
                        {result.sources.some((s) => s.id === m.id) && (
                          <span className="text-primary">· {c.selected}</span>
                        )}
                      </span>
                      <span>{Math.round(m.score * 100)}%</span>
                    </p>
                  ))}
                </li>
                {!!result.sources.length && (
                  <li className="rounded-lg border border-border/60 bg-black/30 p-4">
                    <strong className="text-primary">02 · {c.read}</strong>
                    {result.sources.map((s) => (
                      <details className="mt-2" key={s.id}>
                        <summary className="cursor-pointer">
                          [{s.id}] {s.title}
                        </summary>
                        <p className="mt-2 text-muted-foreground">
                          {s.content}
                        </p>
                      </details>
                    ))}
                  </li>
                )}
              </ol>
            </>
          )}
        </section>
      </div>
      <RunHistory
        key={history.runs[0]?.id}
        history={history}
        lab="ai-agent"
        restore={(saved) => {
          update({ ...saved, live: props.liveAvailable && saved.live });
          document.getElementById("agent-goal")?.focus();
        }}
      />
    </div>
  );
}
