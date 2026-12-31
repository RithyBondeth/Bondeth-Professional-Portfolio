import { experimentCopy } from "./experiment-copy";
import { startTrace } from "./run-history";
import { useState } from "react";
import { useLabRequest } from "../lib/use-lab-request";

export function LiveReview({
  path,
  payload,
  lang,
  format,
  onComplete,
}: {
  onComplete: (
    result: Record<string, unknown>,
    trace: ReturnType<typeof startTrace>,
  ) => void;
  path: string;
  payload: object;
  lang: string;
  format: (body: Record<string, unknown>) => string;
}) {
  const [pending, setPending] = useState(false);
  const [text, setText] = useState("");
  const request = useLabRequest();
  const km = lang === "km";
  const review = path === "review";
  const judge = path.endsWith("judge");
  async function run() {
    const signal = request.start();
    const trace = startTrace();
    setPending(true);
    setText("");
    try {
      const body = await request.postLab<Record<string, unknown>>(
        path,
        { ...payload, lang },
        signal,
        true,
      );
      if (signal.aborted) return;
      trace.mark(km ? "សំណើទៅម៉ូដែល" : "Model request");
      const message = format(body);
      request.accept(body);
      trace.mark(km ? "ការផ្ទៀងផ្ទាត់" : "Validation");
      setText(message);
      onComplete(body, trace);
    } catch (error) {
      if (signal.aborted) return;
      const limited =
        error instanceof Error && ["rate", "budget"].includes(error.message);
      setText(
        limited
          ? km
            ? "ដល់កម្រិតប្រើប្រាស់។ សូមសាកល្បងពេលក្រោយ។"
            : "Usage limit reached. Try again later."
          : km
            ? "មិនអាចភ្ជាប់ម៉ូដែលបានទេ។ សូមសាកល្បងម្តងទៀត។"
            : "Model unavailable. Please try again.",
      );
    } finally {
      if (!signal.aborted) setPending(false);
    }
  }
  return (
    <div className="mt-5 rounded-lg border border-border/60 p-4 text-xs leading-6">
      <p className="font-medium">
        {review
          ? km
            ? "សុំការពន្យល់ពី AI"
            : "Get AI explanation"
          : judge
            ? km
              ? "សុំមតិពីម៉ូដែល"
              : "Get a second opinion"
            : km
              ? "បង្កើតចម្លើយជាមួយប្រភព"
              : "Generate a cited answer"}
      </p>
      <p className="text-muted-foreground">
        {review
          ? "rules" in payload
            ? km
              ? "ផ្ញើតែសេចក្ដីសម្រេច ពិន្ទុ និងប្រភេទហានិភ័យទៅ សេវា AI ខាងក្រៅ។ អត្ថបទដើមនៅក្នុងទំព័រ។"
              : "Only the decision, score and rule names go to an external AI service. Your message stays here."
            : km
              ? "ផ្ញើសំណួរ និងអត្ថបទដកស្រង់រហូតដល់ ៣ ទៅ សេវា AI ខាងក្រៅ។ កុំប្រើព័ត៌មានឯកជន។"
              : "Send your query and up to three excerpts to an external AI service. Avoid private data."
          : km
            ? "បើអ្នកបន្ត អត្ថបទនឹងត្រូវផ្ញើទៅ សេវា AI ខាងក្រៅ។ កុំបញ្ចូលព័ត៌មានឯកជន។ ម៉ូដែលអាចឆ្លើយខុស។"
            : "This optional step sends your text to an external AI service. Avoid private data. Model responses can be wrong."}
      </p>
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className="mt-2 min-h-11 rounded-lg border border-primary/40 px-3 text-primary disabled:opacity-60"
      >
        {pending
          ? km
            ? "កំពុងដំណើរការ…"
            : "Running…"
          : experimentCopy[km ? "km" : "en"].runLive}
      </button>
      {pending && (
        <button
          type="button"
          className="ml-3 min-h-11 text-primary"
          onClick={() => {
            request.cancel();
            setPending(false);
          }}
        >
          {km ? "បោះបង់" : "Cancel"}
        </button>
      )}
      <p role="status" className="wrap-anywhere text-foreground">
        {text}
      </p>
    </div>
  );
}
