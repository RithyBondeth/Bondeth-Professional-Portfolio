import { useState } from "react";
import type { Locale } from "@/shared/i18n";
import { useLabRequest } from "../lib/use-lab-request";
import { experimentCopy } from "./experiment-copy";
export type LabProps = {
  lang: Locale;
  liveAvailable: boolean;
  comparisonAvailable?: boolean;
};
export const panel =
  "min-w-0 rounded-lg border border-border/60 bg-card p-5 sm:p-6";
export const report =
  "technical-palette min-w-0 rounded-lg border border-border/60 bg-technical-surface p-5 sm:p-6";
export const chip =
  "min-h-11 rounded-lg border border-border/60 bg-background px-3 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary aria-pressed:border-primary/50 aria-pressed:bg-primary/5 aria-pressed:text-primary";
export const editor =
  "mt-2 w-full resize-y rounded-lg border border-border/60 bg-background p-4 text-sm leading-relaxed text-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30";

export function useExperiment<T, R>(initial: T) {
  const [inputs, setInputs] = useState(initial);
  const [result, setResult] = useState<R | null>(null);
  const [pending, setPending] = useState(false);
  const request = useLabRequest();
  function update(patch: Partial<T>) {
    request.cancel();
    setPending(false);
    setResult(null);
    setInputs((prev) => ({ ...prev, ...patch }));
  }
  function start() {
    setPending(true);
    setResult(null);
    return request.start();
  }
  function finish(result: R) {
    setPending(false);
    setResult(result);
  }
  return {
    inputs,
    result,
    pending,
    update,
    start,
    finish,
    postLab: request.postLab,
  };
}

export function Controls({
  lang,
  liveAvailable,
  live,
  pending,
  disabled,
  submit,
  onLiveRun,
  previewOnly,
  toggle,
  cancel,
  description,
}: {
  live: boolean;
  pending: boolean;
  disabled: boolean;
  submit: string;
  onLiveRun: () => void;
  previewOnly?: boolean;
  toggle: (value: boolean) => void;
  cancel: () => void;
  description: string;
} & LabProps) {
  const c = experimentCopy[lang];
  return (
    <div className="mt-5">
      {liveAvailable && (
        <fieldset>
          <legend className="sr-only">{c.mode}</legend>
          <div className="flex flex-wrap gap-2">
            {[false, true].map((value) => (
              <button
                key={String(value)}
                type="button"
                className={chip}
                aria-pressed={live === value}
                onClick={() => toggle(value)}
              >
                {value ? c.live : c.local}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <p className="mt-3 text-xs leading-6 text-muted-foreground">
        {description} {live && c.privacy}
      </p>
      <div className="mt-5 flex gap-2">
        <button
          type={live ? "button" : "submit"}
          onClick={live ? onLiveRun : undefined}
          disabled={disabled || pending}
          className="btn-fx btn-fx-primary min-h-12 flex-1 rounded-lg bg-primary-fill px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {pending ? c.pending : live && !previewOnly ? c.runLive : submit}
        </button>
        {pending && (
          <button type="button" className={chip} onClick={cancel}>
            {c.cancel}
          </button>
        )}
      </div>
    </div>
  );
}
