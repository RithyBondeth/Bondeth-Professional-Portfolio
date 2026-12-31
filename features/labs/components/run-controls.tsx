import { useState } from "react";
import { type Policy, useSession } from "../lib/session";
import { chip } from "./experiment-controls";

export function RunControls({ km, policy }: { km: boolean; policy: Policy }) {
  const [open, setOpen] = useState(false);
  const [inputTokens, setInputTokens] = useState(1000);
  const session = useSession();
  const rates = session.rates;
  return (
    <div className="mt-4 text-xs leading-6">
      <button
        type="button"
        className={chip}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {km ? "ការកំណត់ដំណើរការ" : "Run settings"} {open ? "−" : "+"}
      </button>
      {open && (
        <div className="mt-3 space-y-3 rounded-lg border border-border/50 p-4">
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={policy.cache}
              className="accent-primary"
              onChange={(e) => session.configure({ cache: e.target.checked })}
            />
            {km
              ? "ប្រើលទ្ធផលដដែលក្នុងទំព័ររយៈពេល ៥ នាទី"
              : "Reuse matching results on this page for 5 minutes"}
          </label>
          <p className="text-muted-foreground">
            {km
              ? "ទិន្នន័យបញ្ចូល និងលទ្ធផលអាចស្ថិតក្នុងអង្គចងចាំបណ្ដោះអាសន្ន។ ការបិទ ឬសម្អាតប្រវត្តិនឹងលុបឃ្លាំងបណ្ដោះអាសន្ន។"
              : "Inputs and results may be held in memory. Turn off reuse or clear history to empty the cache."}
          </p>

          <label className="block">
            {km
              ? "ថវិកាថូខិនចម្លើយសរុបក្នុងការសាកល្បងមួយ"
              : "Total output token budget per run"}{" "}
            · {policy.budget}
            <input
              className="block min-h-11 w-full accent-primary"
              type="range"
              min={128}
              max={2400}
              step={32}
              value={policy.budget}
              onChange={(e) =>
                session.configure({ budget: Number(e.target.value) })
              }
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              {km
                ? "កម្រិតថូខិនចម្លើយក្នុងមួយការហៅ"
                : "Output token limit per model call"}{" "}
              · {policy.cap}
              <input
                className="block min-h-11 w-full accent-primary"
                type="range"
                min={64}
                max={600}
                step={8}
                value={policy.cap}
                onChange={(e) =>
                  session.configure({ cap: Number(e.target.value) })
                }
              />
            </label>
            <label>
              {km ? "ពេលរង់ចាំសំណើផ្ទាល់" : "Live request timeout"} ·{" "}
              {policy.timeout} s
              <input
                className="block min-h-11 w-full accent-primary"
                type="range"
                min={3}
                max={30}
                value={policy.timeout}
                onChange={(e) =>
                  session.configure({ timeout: Number(e.target.value) })
                }
              />
            </label>
          </div>
          {rates && (
            <label className="block">
              {km
                ? "ប៉ាន់ស្មានថូខិនបញ្ចូលក្នុងមួយការហៅ"
                : "Estimated input tokens per call"}{" "}
              · {inputTokens}
              <input
                className="block min-h-11 w-full accent-primary"
                type="range"
                min={100}
                max={12000}
                step={100}
                value={inputTokens}
                onChange={(e) => setInputTokens(Number(e.target.value))}
              />
            </label>
          )}
          <p className="text-muted-foreground">
            {rates
              ? (km
                  ? "តម្លៃប៉ាន់ស្មានសម្រាប់ម៉ូដែលចម្បង ប្រសិនបើឆ្លើយពេញកម្រិតក្នុងមួយការហៅ"
                  : "Primary model estimate per call at the full output limit") +
                " · $" +
                (
                  (rates.input * inputTokens +
                    Math.min(policy.budget, policy.cap) * rates.output) /
                  1e6
                ).toFixed(6)
              : km
                ? "មិនទាន់កំណត់តម្លៃថូខិនទេ។"
                : "Token pricing is unavailable."}{" "}
            {km
              ? "ការសាកល្បងម្ដងទៀតអាចចំណាយបន្ថែម។"
              : "Retries and additional steps can cost extra."}
          </p>
        </div>
      )}
    </div>
  );
}
