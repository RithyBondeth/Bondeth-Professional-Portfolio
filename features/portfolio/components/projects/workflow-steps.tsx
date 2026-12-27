"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function WorkflowSteps({ steps }: { steps: [string, string][] }) {
  const [active, setActive] = useState(0);
  return (
    <>
      <ol className="mt-4 flex flex-col gap-2 lg:flex-row">
        {steps.map(([label], index) => (
          <li
            className="flex min-w-0 flex-1 flex-col items-center gap-2 lg:flex-row"
            key={label}
          >
            <button
              type="button"
              aria-pressed={active === index}
              onClick={() => setActive(index)}
              className="flex min-h-12 min-w-0 w-full [overflow-wrap:anywhere] items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-sm font-semibold hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              <span className="font-mono text-xs">0{index + 1}</span>
              {label}
            </button>
            {index < steps.length - 1 && (
              <ArrowRight
                aria-hidden
                className="size-4 shrink-0 rotate-90 text-primary lg:rotate-0"
              />
            )}
          </li>
        ))}
      </ol>
      <p
        aria-live="polite"
        aria-atomic="true"
        className="mt-4 max-w-3xl text-sm leading-7 text-field-muted-foreground"
      >
        {steps[active][1]}
      </p>
    </>
  );
}
