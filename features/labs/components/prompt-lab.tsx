"use client";
import { coverage, expandTemplate } from "../domain/benchmarks";
import { words } from "../domain/semantic";
import { track } from "@vercel/analytics";
import { renderPrompt, type PromptReply } from "../domain/experiments";

import {
  RunHistory,
  startTrace,
  usageMetrics,
  useRunHistory,
  type Metric,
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
  input: string;
  a: string;
  b: string;
  temperature: number;
  maxTokens: number;
  live: boolean;
  variables: string;
  required: string;
  compare: boolean;
};
type Variant = {
  key: string;
  prompt: string;
  reply?: PromptReply;
  error?: string;
  reused?: boolean;
};
function preset([, input, a, b]: string[]) {
  return { input, a, b };
}
export function PromptLab(props: LabProps) {
  const c = experimentCopy[props.lang];
  const history = useRunHistory<Inputs>(props.lang);
  const { inputs, result, pending, update, start, finish, postLab } =
    useExperiment<Inputs, Variant[]>({
      ...preset(c.promptPresets[0]),
      temperature: 0.3,
      maxTokens: 256,
      live: false,
      variables: "",
      required: "",
      compare: false,
    });
  const { input, a, b, temperature, maxTokens, live } = inputs;
  const km = props.lang === "km";
  const compare = live && props.comparisonAvailable && inputs.compare;
  const requirements = inputs.required.split(",");
  const variants = [a, b].map((source, i) => {
    const template = expandTemplate(source, inputs.variables) ?? "";
    return {
      template,
      key: i ? "B" : "A",
      prompt: renderPrompt(template.trim(), input.trim()),
    };
  });
  const reuse =
    live &&
    !compare &&
    temperature === 0 &&
    variants[0].prompt === variants[1].prompt;
  const valid = !!input.trim() && variants.every((v) => v.prompt);
  async function run() {
    const signal = start();
    const trace = startTrace();
    trace.mark(c.rendered);
    const output = await Promise.all(
      variants
        .slice(0, reuse ? 1 : 2)
        .map(async ({ template, key, prompt }): Promise<Variant> => {
          const variant = { key, prompt: prompt! };
          if (!live)
            return history.session.local(
              JSON.stringify(["local", variant]),
              () => variant,
            );
          try {
            const reply = await postLab<PromptReply>(
              "prompt-playground",
              {
                template,
                input,
                temperature,
                maxTokens,
                lang: props.lang,
                compare: !!compare && key === "B",
              },
              signal,
              true,
              reuse ? 1 : 2,
              temperature === 0 ? "" : key,
            );
            if (
              typeof reply.text !== "string" ||
              !reply.text.trim() ||
              typeof reply.usage?.model !== "string" ||
              typeof reply.usage.tokens !== "number"
            )
              throw new Error();
            history.session.accept(reply);
            return { ...variant, reply };
          } catch (error) {
            return {
              ...variant,
              error:
                error instanceof Error &&
                ["rate", "budget"].includes(error.message)
                  ? c.limited
                  : c.failed,
            };
          } finally {
            trace.mark(c.live + " " + key);
          }
        }),
    );
    if (signal.aborted) return;
    const metrics: Metric[] = [];
    for (const v of output) {
      const text = v.reply?.text ?? v.prompt;
      metrics.push([
        (v.reply ? c.responses : c.rendered) +
          " " +
          v.key +
          " · " +
          c.characters,
        Array.from(text).length,
      ]);
      const score = coverage(text, requirements).percent;
      if (score !== null && !v.error)
        metrics.push([
          (km ? "ពាក្យត្រូវគ្នា" : "Term coverage") + " " + v.key,
          score + "%",
        ]);
      if (typeof v.reply?.modelMs === "number")
        metrics.push([
          (km ? "រយៈពេលឆ្លើយតប" : "Response time") + " " + v.key,
          v.reply.modelMs + " ms",
        ]);
      for (const [label, value] of usageMetrics(v.reply?.usage, history.labels))
        metrics.push([label + " " + v.key, value]);
    }
    if (live) metrics.push([c.temperature, temperature], [c.cap, maxTokens]);
    if (reuse) output.push({ ...output[0], key: "B", reused: true });
    trace.mark(history.labels.check);
    finish(output);
    history.save({
      title: live ? c.responses : c.rendered,
      inputs,
      output,
      summary: output
        .map(
          (v) =>
            v.key +
            " · " +
            (v.error ?? v.reply?.text ?? v.prompt).slice(0, 140),
        )
        .join("\n"),
      metrics,
      stages: trace.stages,
    });
    track("lab_run", { lab: "prompt-playground", live });
  }
  return (
    <div>
      <form
        className={panel}
        onSubmit={(event) => {
          event.preventDefault();
          if (live) return;
          if (valid && !pending) void run();
        }}
      >
        <h2 className="text-lg font-semibold">
          <label htmlFor="prompt-input">{c.input}</label>
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {c.promptPresets.map((row) => (
            <button
              type="button"
              key={row[0]}
              className={chip}
              aria-pressed={input === row[1] && a === row[2] && b === row[3]}
              onClick={() => update(preset(row))}
            >
              {row[0]}
            </button>
          ))}
        </div>
        <textarea
          id="prompt-input"
          className={editor}
          value={input}
          rows={3}
          maxLength={1500}
          onChange={(e) => update({ input: e.target.value })}
        />
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {variants.map(({ key, template, prompt }) => (
            <label key={key} className="min-w-0 text-sm font-medium">
              {c.template} {key}
              <textarea
                className={editor}
                id={"template-" + key}
                value={template}
                rows={5}
                maxLength={1000}
                aria-invalid={!prompt}
                aria-describedby="prompt-hint"
                onChange={(e) =>
                  update(
                    key === "A" ? { a: e.target.value } : { b: e.target.value },
                  )
                }
              />
            </label>
          ))}
        </div>
        <p
          id="prompt-hint"
          className={
            "mt-2 text-xs leading-6 " +
            (variants.every((v) => v.prompt)
              ? "text-muted-foreground"
              : "text-status-warning")
          }
        >
          {c.hint}
        </p>
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-primary">
            {km ? "អថេរ និងលក្ខខណ្ឌវាយតម្លៃ" : "Variables and scoring rules"}
          </summary>
          <label className="mt-3 block">
            {km ? "អថេរបន្ថែមជា JSON" : "Additional variables as JSON"} ·{" "}
            {"{{audience}}"}
            <textarea
              className={editor}
              rows={2}
              value={inputs.variables}
              maxLength={1500}
              placeholder={
                km ? '{"audience":"និស្សិត"}' : '{"audience":"students"}'
              }
              onChange={(e) => update({ variables: e.target.value })}
            />
          </label>
          <label>
            {km
              ? "ពាក្យចាំបាច់ បំបែកដោយសញ្ញាក្បៀស"
              : "Required terms, comma separated"}
            <input
              className={editor}
              value={inputs.required}
              maxLength={300}
              onChange={(e) => update({ required: e.target.value })}
            />
          </label>
          {!valid && (
            <p role="alert">
              {km
                ? "ពិនិត្យ JSON អថេរ និងគំរូ។"
                : "Check variable JSON and unresolved placeholders."}
            </p>
          )}
        </details>
        {live && props.comparisonAvailable && (
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={inputs.compare}
              onChange={(e) => update({ compare: e.target.checked })}
            />
            {km ? "ប្រើម៉ូដែលទីពីរសម្រាប់ B" : "Use comparison model for B"}
          </label>
        )}
        {valid && variants[0].prompt === variants[1].prompt && (
          <p className="text-xs text-status-warning">
            {compare
              ? km
                ? "ប្រៀបធៀបម៉ូដែលពីរដោយប្រើសារដូចគ្នា។"
                : "Comparing two models with the same prompt."
              : reuse
                ? c.reuse
                : c.identical}
          </p>
        )}
        {live && (
          <div className="mt-4 grid gap-4 rounded-lg border border-border/50 bg-background p-4 text-sm sm:grid-cols-2">
            <label>
              {c.temperature} · {temperature}
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={temperature}
                onChange={(e) =>
                  update({ temperature: Number(e.target.value) })
                }
                className="block min-h-10 w-full accent-primary"
              />
            </label>
            <label>
              {c.cap} · {maxTokens}
              <input
                type="range"
                min={64}
                max={600}
                step={8}
                value={maxTokens}
                onChange={(e) => update({ maxTokens: Number(e.target.value) })}
                className="block min-h-10 w-full accent-primary"
              />
            </label>
          </div>
        )}
        <Controls
          onLiveRun={run}
          {...props}
          live={live}
          pending={pending}
          disabled={!valid}
          submit={live ? c.generate : c.preview}
          toggle={(value) => update({ live: value })}
          cancel={() => update({})}
          description={
            live
              ? compare
                ? km
                  ? "ប្រៀបធៀបចម្លើយពីម៉ូដែលពីរ។"
                  : "Compare responses from two models."
                : c.promptLive
              : c.promptLocal
          }
        />
      </form>
      <section className={report + " mt-6"} aria-live="polite">
        <h2 className="text-lg font-semibold">
          {live ? c.responses : c.rendered}
        </h2>
        {!result ? (
          <p className="mt-4 grid min-h-40 place-items-center rounded-lg border border-dashed border-border/50 p-5 text-sm text-muted-foreground">
            {pending ? c.pending : c.promptEmpty}
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {result.map((v) => (
              <article
                key={v.key}
                className="min-w-0 rounded-lg border border-border/50 bg-black/30 p-4"
              >
                <h3 className="font-mono text-xs text-primary">
                  {c.template} {v.key} ·{" "}
                  {Array.from(v.reply?.text ?? v.prompt).length} {c.characters}
                </h3>
                {v.error && (
                  <p role="alert" className="mt-3 text-xs text-status-warning">
                    {v.error}
                  </p>
                )}
                {v.error && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {c.rendered}
                  </p>
                )}
                <p className="mt-4 whitespace-pre-wrap wrap-anywhere text-sm leading-7">
                  {v.reply?.text ?? v.prompt}
                </p>
                {!v.error && (
                  <ComparisonText
                    km={km}
                    text={v.reply?.text ?? v.prompt}
                    other={result.find((row) => row !== v)}
                    terms={requirements}
                  />
                )}
                {v.reply && (
                  <>
                    <p className="mt-4 wrap-anywhere font-mono text-xs text-muted-foreground">
                      {v.reused
                        ? c.reuse
                        : v.reply.usage.model +
                          " · " +
                          v.reply.usage.tokens +
                          " " +
                          history.labels.tokens +
                          (typeof v.reply.modelMs === "number"
                            ? " · " + v.reply.modelMs + " ms"
                            : "")}
                    </p>
                    {v.reply.truncated && (
                      <p className="mt-2 text-xs text-status-warning">
                        {c.truncated}
                      </p>
                    )}
                    <details className="mt-3 text-xs">
                      <summary className="cursor-pointer leading-7 text-primary">
                        {c.rendered}
                      </summary>
                      <p className="whitespace-pre-wrap wrap-anywhere leading-6">
                        {v.prompt}
                      </p>
                    </details>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
      <RunHistory
        key={history.runs[0]?.id}
        history={history}
        lab="prompt-playground"
        restore={(saved) => {
          update({ ...saved, live: props.liveAvailable && saved.live });
          document.getElementById("prompt-input")?.focus();
        }}
      />
    </div>
  );
}

function ComparisonText({
  km,
  text,
  other,
  terms,
}: {
  km: boolean;
  text: string;
  other?: Variant;
  terms: string[];
}) {
  const score = coverage(text, terms);
  const peer = new Set(words(other?.reply?.text ?? other?.prompt ?? ""));
  const diff = [...new Set(words(text))].filter((t) => !peer.has(t));
  return (
    <div className="mt-3 text-xs leading-6 wrap-anywhere text-muted-foreground">
      {score.percent !== null && (
        <p>
          {km ? "ពាក្យត្រូវគ្នា" : "Term coverage"} · {score.percent}%{" "}
          {score.missing.length > 0 &&
            (km ? "ខ្វះ " : "Missing ") + score.missing.join(", ")}
        </p>
      )}
      {!other?.error && (
        <p>
          {km ? "ពាក្យមានតែក្នុងកំណែនេះ" : "Words unique to this variant"} ·{" "}
          {diff.slice(0, 30).join(" · ") || "—"}
        </p>
      )}
    </div>
  );
}
