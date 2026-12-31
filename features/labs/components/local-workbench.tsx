"use client";
import { LiveReview } from "./live-review";
import type { ReactNode } from "react";
import { panel, report } from "./experiment-controls";
import { track } from "@vercel/analytics";
import {
  RunHistory,
  usageMetrics,
  type startTrace,
  useRunHistory,
  type Metric,
} from "./run-history";
import { useExperiment } from "./experiment-controls";

export function useWorkbench<T, R>(initial: T, lang: string, lab: string) {
  const form = useExperiment<T, R>(initial);
  const history = useRunHistory<T>(lang);
  function record(
    output: R,
    summary: string,
    metrics: Metric[],
    trace: ReturnType<typeof startTrace>,
    inputs: T = form.inputs,
  ) {
    form.finish(output);
    history.save({
      title: lang === "km" ? "ក្នុងទំព័រ" : "Local",
      inputs,
      output,
      summary,
      metrics,
      stages: trace.stages,
    });
    track("lab_run", { lab, live: false });
  }
  const log = (
    <RunHistory
      key={history.runs[0]?.id}
      history={history}
      lab={lab}
      restore={(saved) => {
        form.update(saved);
        document
          .querySelector<HTMLTextAreaElement>("main form textarea")
          ?.focus();
      }}
    />
  );
  return {
    ...form,
    review: (payload: object, inputs: T = form.inputs) => (
      <LiveReview
        key={JSON.stringify(payload)}
        path="review"
        lang={lang}
        payload={{ lab, ...payload }}
        format={(body) => {
          if (typeof body.explanation !== "string") throw new Error("invalid");
          return body.explanation;
        }}
        onComplete={(output, trace) => {
          history.save({
            title: lang === "km" ? "ការពន្យល់ពី AI" : "AI explanation",
            inputs,
            output,
            summary: String(output.explanation),
            metrics: usageMetrics(output.usage, history.labels),
            stages: trace.stages,
          });
          track("lab_run", { lab, live: true });
        }}
      />
    ),
    record,
    log,
    compute: (fn: () => R) =>
      history.session.local(JSON.stringify(form.inputs), fn),
  };
}
export function Workbench({
  title,
  heading,
  submit,
  disabled,
  run,
  children,
  log,
  result,
  note,
  km,
}: {
  title: string;
  heading: string;
  submit: string;
  disabled: boolean;
  run: () => void;
  children: ReactNode;
  log: ReactNode;
  result: ReactNode;
  note: string;
  km: boolean;
}) {
  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <form
          className={panel}
          onSubmit={(e) => {
            e.preventDefault();
            if (!disabled) run();
          }}
        >
          <h2 className="text-lg font-semibold">
            <span className="mr-2 font-mono text-xs text-primary">01 /</span>
            {title}
          </h2>
          <div className="mt-5 space-y-4 text-sm">{children}</div>
          <p className="mt-4 text-xs leading-6 text-muted-foreground">{note}</p>
          <button
            type="submit"
            disabled={disabled}
            className="btn-fx btn-fx-primary mt-5 min-h-12 w-full rounded-lg bg-primary-fill px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {submit}
          </button>
        </form>
        <section className={report + " lg:self-stretch"} aria-live="polite">
          <h2 className="text-lg font-semibold">
            <span className="mr-2 font-mono text-xs text-primary">02 /</span>
            {heading}
          </h2>
          <div className="mt-5 space-y-4 wrap-anywhere text-sm leading-7">
            {result || (
              <p className="grid min-h-64 place-items-center rounded-lg border border-dashed border-border/50 bg-black/30 p-6 text-center text-muted-foreground">
                {km
                  ? "កែទិន្នន័យ រួចដំណើរការដើម្បីមើលលទ្ធផល។"
                  : "Edit the example and run it to see the results."}
              </p>
            )}
          </div>
        </section>
      </div>
      {log}
    </div>
  );
}
