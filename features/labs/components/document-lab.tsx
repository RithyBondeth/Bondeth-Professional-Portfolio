"use client";
import { useState } from "react";
import { analyzeDocument, maxText } from "../domain/documents";
import { readDocuments } from "../lib/read-document";
import { editor, chip, type LabProps } from "./experiment-controls";
import { Workbench, useWorkbench } from "./local-workbench";
import { startTrace } from "./run-history";

export function DocumentLab({ lang, liveAvailable }: LabProps) {
  const km = lang === "km";
  const example = km
    ? "របាយការណ៍គម្រោងបណ្ណាល័យ\nបណ្ណាល័យនឹងបើកនៅថ្ងៃទី 2026-10-12។ ថវិកាគម្រោងចំនួន ៥០០០០០ រៀល សម្រាប់សៀវភៅថ្មី។\nសូមផ្ញើបញ្ជីសៀវភៅទៅ team@example.org មុនថ្ងៃទី 2026-10-01។\nសិស្សអាចខ្ចីសៀវភៅពីរក្បាលក្នុងមួយសប្តាហ៍។"
    : "Community library update\nThe library opens on 2026-10-12. The team approved a budget of $1,200 for new books.\nSend the reading list to team@example.org by 2026-10-01.\nStudents can borrow two books per week.";
  const {
    inputs,
    update,
    result,
    record,
    review,
    compute,
    log,
    start,
    pending: loading,
  } = useWorkbench<
    { text: string; size: number; query: string },
    ReturnType<typeof analyzeDocument>
  >({ text: example, size: 160, query: "" }, lang, "document-intelligence");
  const [error, setError] = useState(false);
  const labels = km
    ? { dates: "កាលបរិច្ឆេទ", amounts: "ចំនួនទឹកប្រាក់", emails: "អ៊ីមែល" }
    : { dates: "Dates", amounts: "Amounts", emails: "Emails" };
  const chunks = km ? "ចំណែកអត្ថបទ" : "Chunks",
    fields = km ? "ទិន្នន័យដែលស្រង់បាន" : "Extracted fields",
    summary = km ? "ប្រយោគសំខាន់" : "Key sentences";
  async function load(files: File[]) {
    const signal = start();
    setError(false);
    try {
      const text = await readDocuments(files, signal);
      if (!signal.aborted) update({ text, query: "" });
    } catch {
      if (signal.aborted) return;
      update({});
      setError(true);
    }
  }
  function run() {
    const trace = startTrace();
    const data = compute(() =>
      analyzeDocument(inputs.text, inputs.size, inputs.query),
    );
    trace.mark(chunks);
    const metrics = Object.entries(data.fields).map(
      ([k, v]): [string, number] => [
        labels[k as keyof typeof labels],
        v.length,
      ],
    );
    trace.mark(fields);
    record(
      data,
      data.summary
        .map((s) => s.line)
        .join(" ")
        .slice(0, 250),
      [[chunks, data.chunks.length], ...metrics],
      trace,
    );
  }
  return (
    <Workbench
      km={km}
      log={log}
      run={run}
      disabled={loading || !inputs.text.trim()}
      title={km ? "ឯកសារដើម" : "Source document"}
      heading={km ? "ការវិភាគឯកសារ" : "Document analysis"}
      submit={km ? "វិភាគឯកសារ" : "Analyze document"}
      note={
        km
          ? "ដំណើរការក្នុងកម្មវិធីរុករក។ ប្រើឯកសារគំរូ។ JSON រួមបញ្ចូលអត្ថបទដើម។ អតិបរមា ៣ MB, ៣០ ទំព័រ និង ៣០០០០ តួអក្សរ។"
          : "Processed in your browser. Use sample data. JSON exports include the source text. Limit of 3 MB, 30 PDF pages and 30,000 characters."
      }
      result={
        result && (
          <>
            <p>
              {km ? "ចំនួនឯកសារ" : "Documents"} · {result.sourceCount}
            </p>
            <h3 className="font-semibold text-primary">
              {inputs.query.trim()
                ? km
                  ? "ចម្លើយស្រង់ពីឯកសារ"
                  : "Extractive answer"
                : summary}
            </h3>
            <ul className="list-disc space-y-2 pl-5">
              {result.summary.map((s) => (
                <li key={s.i}>
                  [{s.source}]{" "}
                  <mark className="bg-primary/15 text-foreground">
                    {s.line}
                  </mark>
                  <details>
                    <summary className="cursor-pointer text-xs text-primary">
                      {km ? "មើលប្រភព" : "View source"}
                    </summary>
                    <Evidence
                      text={
                        inputs.text.trim().normalize("NFC").split("\f")[
                          s.source - 1
                        ]
                      }
                      line={s.line}
                    />
                  </details>
                </li>
              ))}
            </ul>
            {!result.summary.length && (
              <p>
                {km
                  ? "រកមិនឃើញពាក្យនេះទេ។"
                  : "No sentence contains your search terms."}
              </p>
            )}
            <p className="text-xs leading-6 text-muted-foreground">
              {result.keywords.join(" · ")}
            </p>
            <h3 className="font-semibold text-primary">{fields}</h3>
            <dl className="space-y-2">
              {Object.entries(result.fields).map(([key, values]) => (
                <div
                  className="rounded-lg border border-border/50 p-3"
                  key={key}
                >
                  <dt className="text-xs text-muted-foreground">
                    {labels[key as keyof typeof labels]}
                  </dt>
                  <dd>{values.join(" · ") || "—"}</dd>
                </div>
              ))}
            </dl>
            {result.tables.map(({ source, rows }, i) => (
              <div key={i} className="max-w-full overflow-auto">
                <table className="w-full text-left text-xs">
                  <caption>
                    {km ? "តារាង" : "Table"} · [{source}]
                  </caption>
                  <thead>
                    <tr>
                      {rows[0].map((value, j) => (
                        <th key={j} scope="col" className="border-b p-2">
                          {value}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(1).map((row, r) => (
                      <tr key={r}>
                        {row.map((v, j) => (
                          <td key={j} className="p-2">
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
            <details>
              <summary className="cursor-pointer text-primary">
                {chunks} · {result.chunks.length}
              </summary>
              <ol className="mt-3 max-h-80 space-y-3 overflow-auto">
                {result.chunks.map((part, i) => (
                  <li
                    className="whitespace-pre-wrap rounded-lg bg-black/30 p-3"
                    key={i}
                  >
                    <span className="font-mono text-xs text-primary">
                      [{i + 1}]{" "}
                    </span>
                    {part}
                  </li>
                ))}
              </ol>
            </details>
            {liveAvailable &&
              result.summary.length > 0 &&
              review({
                query: inputs.query,
                passages: result.summary
                  .slice(0, 3)
                  .map((s) => s.line.slice(0, 600)),
              })}
          </>
        )
      }
    >
      <label className="block">
        {km ? "បញ្ចូលឯកសារអត្ថបទ" : "Import text"} · TXT, MD, CSV, PDF, PNG, JPG
        <input
          type="file"
          multiple
          accept=".txt,.md,.csv,.pdf,.png,.jpg,.jpeg"
          className="mt-2 block min-h-11 w-full min-w-0 text-xs file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-border file:px-3 file:text-primary"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (files.length) void load(files);
          }}
        />
      </label>
      <p className="text-xs leading-6 text-muted-foreground">
        {km
          ? "រហូតដល់ ៤ ឯកសារ។ OCR ខ្មែរ និងអង់គ្លេសសម្រាប់រូបភាព និង PDF ស្កេនរហូតដល់ ៣ ទំព័រក្នុងមួយឯកសារ។ សូមផ្ទៀងផ្ទាត់អត្ថបទ ជាពិសេសស្រៈ និងសញ្ញាខ្មែរ។"
          : "Up to four files. English and Khmer OCR runs on images and up to three scanned pages per PDF. Verify extracted text, especially Khmer vowel marks."}
      </p>
      {loading && (
        <button type="button" className={chip} onClick={() => update({})}>
          {km ? "បោះបង់" : "Cancel"}
        </button>
      )}
      {loading && <p role="status">{km ? "កំពុងអាន…" : "Reading…"}</p>}
      {error && (
        <p className="text-status-warning" role="alert">
          {km
            ? "អានមិនបាន។ សូមពិនិត្យប្រភេទ ទំហំ និងភាពច្បាស់នៃឯកសារ។"
            : "Could not import. Check file type, size and image clarity, or paste the text."}
        </p>
      )}
      <button
        type="button"
        className={chip}
        onClick={() => {
          setError(false);
          update({ text: example, query: "" });
        }}
      >
        {km ? "ប្រើគំរូ" : "Load example"}
      </button>
      <label className="block">
        {km ? "អត្ថបទ" : "Text"} · {inputs.text.length}/{maxText}
        <textarea
          className={editor}
          rows={9}
          disabled={loading}
          maxLength={maxText}
          value={inputs.text}
          onChange={(e) => {
            setError(false);
            update({ text: e.target.value });
          }}
        />
      </label>
      <label className="block">
        {km
          ? "សំណួរ ឬពាក្យគន្លឹះ (ជាជម្រើស)"
          : "Question or focus keywords (optional)"}
        <input
          className={editor}
          disabled={loading}
          maxLength={150}
          value={inputs.query}
          onChange={(e) => update({ query: e.target.value })}
        />
      </label>
      <label className="block">
        {km ? "ចំនួនតួអក្សរក្នុងចំណែក" : "Characters per chunk"} · {inputs.size}
        <input
          className="block min-h-11 w-full accent-primary"
          type="range"
          disabled={loading}
          min={80}
          max={800}
          step={20}
          value={inputs.size}
          onChange={(e) => update({ size: Number(e.target.value) })}
        />
      </label>
    </Workbench>
  );
}

function Evidence({ text, line }: { text: string; line: string }) {
  const start = text.indexOf(line);
  return (
    <p className="whitespace-pre-wrap text-xs leading-6">
      {text.slice(Math.max(0, start - 160), start)}
      <mark>{line}</mark>
      {text.slice(start + line.length, start + line.length + 160)}
    </p>
  );
}
