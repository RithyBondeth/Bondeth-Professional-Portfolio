"use client";
import { startTrace } from "./run-history";
import { useState } from "react";
import { jsonrepair } from "jsonrepair";
import { checkSchema, evaluateDataset } from "../domain/benchmarks";
import { chip, editor, panel } from "./experiment-controls";

function inspect(schema: string, input: string, expected: string) {
  const definition = JSON.parse(schema),
    reference = JSON.parse(expected);
  if (checkSchema(definition, reference, reference).issues.length)
    throw Error();
  let fixed = input;
  try {
    JSON.parse(input);
  } catch {
    fixed = jsonrepair(input);
  }
  const after = checkSchema(definition, JSON.parse(fixed), reference);
  return { ...after, fixed, repaired: fixed !== input };
}
export type SchemaInputs = { schema: string; sample: string; expected: string };
export function SchemaPanel({
  km,
  initial,
  record,
}: {
  km: boolean;
  initial?: SchemaInputs;
  record: (
    custom: SchemaInputs,
    data: ReturnType<typeof inspect>,
    trace: ReturnType<typeof startTrace>,
  ) => void;
}) {
  const [schema, setSchema] = useState(
    initial?.schema ??
      JSON.stringify(
        {
          type: "object",
          required: ["user"],
          properties: {
            user: {
              type: "object",
              required: ["name", "roles"],
              properties: {
                name: { type: "string" },
                roles: { type: "array", items: { type: "string" } },
              },
            },
          },
        },
        null,
        2,
      ),
  );
  const [sample, setSample] = useState(
    initial?.sample ??
      (km
        ? "{user:{name:'សុខា',roles:['អ្នកនិពន្ធ']}}"
        : "{user:{name:'Sokha',roles:['editor']}}"),
  );
  const [expected, setExpected] = useState(
    initial?.expected ??
      JSON.stringify({
        user: {
          name: km ? "សុខា" : "Sokha",
          roles: [km ? "អ្នកអាន" : "reader"],
        },
      }),
  );
  const [report, setReport] = useState<ReturnType<typeof inspect> | null>();
  return (
    <details
      open={initial ? true : undefined}
      className={panel + " col-span-full text-sm"}
    >
      <summary className="cursor-pointer font-semibold text-primary">
        {km ? "សាកល្បងគ្រោង JSON ផ្ទាល់ខ្លួន" : "Custom JSON schema"}
      </summary>
      <p className="my-3 text-xs leading-6">
        {km
          ? "ពិនិត្យក្នុងកម្មវិធីរុករក។ គាំទ្រជម្រៅ ៨ កម្រិត និង ៥០០ ធាតុ។ ពាក្យគន្លឹះដែលអាចប្រើបាន"
          : "Local validation supports eight levels and 500 nodes. Supported keywords"}{" "}
        · type, properties, required, additionalProperties, items
      </p>
      <div className="grid gap-4 lg:grid-cols-3">
        {(
          [
            [km ? "គ្រោង" : "Schema", schema, setSchema],
            [km ? "ចម្លើយសាកល្បង" : "Candidate JSON", sample, setSample],
            [km ? "ចម្លើយគំរូ" : "Reference JSON", expected, setExpected],
          ] as const
        ).map(([label, value, set]) => (
          <label key={label}>
            {label}
            <textarea
              rows={7}
              maxLength={8000}
              className={editor + " font-mono"}
              value={value}
              onChange={(e) => {
                set(e.target.value);
                setReport(undefined);
              }}
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        className={chip + " mt-3"}
        onClick={() => {
          try {
            const trace = startTrace();
            const data = inspect(schema, sample, expected);
            trace.mark(km ? "ផ្ទៀងផ្ទាត់" : "Validate");
            setReport(data);
            record({ schema, sample, expected }, data, trace);
          } catch {
            setReport(null);
          }
        }}
      >
        {km ? "ជួសជុល និងផ្ទៀងផ្ទាត់" : "Repair and validate"}
      </button>
      <div role="status" className="mt-3 space-y-2 wrap-anywhere">
        {report === null
          ? km
            ? "សូមពិនិត្យគ្រោង ចម្លើយគំរូ និង JSON។"
            : "Check schema constraints, reference and candidate syntax."
          : report && (
              <>
                <p>
                  {report.repaired
                    ? km
                      ? "វាក្យសម្ពន្ធខុស → បានជួសជុល"
                      : "Invalid syntax → repaired"
                    : km
                      ? "វាក្យសម្ពន្ធត្រឹមត្រូវ"
                      : "Valid syntax"}{" "}
                  ·{" "}
                  {report.issues.length
                    ? km
                      ? "មិនត្រូវគ្រោង"
                      : "Schema mismatch"
                    : km
                      ? "ត្រូវគ្រោង"
                      : "Schema valid"}
                </p>
                <pre className="whitespace-pre-wrap rounded-lg bg-secondary p-3">
                  {report.fixed}
                </pre>
                <p>
                  {km ? "ភាពត្រឹមត្រូវតាមវាល" : "Field accuracy"} ·{" "}
                  {report.fields.filter((f) => f.match).length}/
                  {report.fields.length}
                </p>
                {report.issues.map((v, i) => (
                  <p key={i}>{v}</p>
                ))}
                {report.fields.map((f, i) => (
                  <p key={i}>
                    {f.match ? "✓" : "×"} {f.path}
                  </p>
                ))}
              </>
            )}
      </div>
    </details>
  );
}
export function DatasetPanel({
  km,
  threshold,
  initial,
  record,
}: {
  initial?: string;
  record: (
    raw: string,
    result: ReturnType<typeof evaluateDataset>,
    trace: ReturnType<typeof startTrace>,
  ) => void;
  km: boolean;
  threshold: number;
}) {
  const [raw, setRaw] = useState(
    initial ??
      JSON.stringify(
        [
          {
            id: "en",
            required: ["database", "search"],
            outputs: { A: "Database search", B: "Database" },
          },
          {
            id: "km",
            required: ["ភ្នំពេញ", "កម្ពុជា"],
            outputs: { A: "ភ្នំពេញ", B: "ភ្នំពេញ កម្ពុជា" },
          },
        ],
        null,
        2,
      ),
  );
  const [result, setResult] = useState<ReturnType<
    typeof evaluateDataset
  > | null>();
  const [base, setBase] = useState<typeof result>();
  return (
    <details
      open={initial !== undefined ? true : undefined}
      className={panel + " mt-6 text-sm"}
    >
      <summary className="cursor-pointer font-semibold text-primary">
        {km
          ? "ទិន្នន័យផ្ទាល់ខ្លួន និងចំណាត់ថ្នាក់"
          : "Custom dataset and leaderboard"}
      </summary>
      <p className="mt-3 text-xs leading-6">
        {km
          ? "បិទភ្ជាប់ JSON រហូតដល់ ៥០ ករណី និង ៨ ម៉ូដែលដូចគ្នា។ គណនាភាគរយពាក្យដែលរកឃើញក្នុងចម្លើយ។"
          : "Paste up to 50 JSON cases with the same 1–8 models. Scores measure required term coverage in supplied responses."}
      </p>
      <textarea
        aria-label={km ? "ទិន្នន័យ JSON" : "Dataset JSON"}
        rows={9}
        className={editor + " font-mono"}
        value={raw}
        maxLength={50000}
        onChange={(e) => {
          setRaw(e.target.value);
          setResult(undefined);
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={chip}
          onClick={() => {
            try {
              const trace = startTrace();
              const data = evaluateDataset(raw, threshold);
              trace.mark(km ? "វាយតម្លៃ" : "Evaluate");
              setResult(data);
              record(raw, data, trace);
            } catch {
              setResult(null);
            }
          }}
        >
          {km ? "វាយតម្លៃទិន្នន័យ" : "Score dataset"} · {threshold}%
        </button>
        <button
          type="button"
          className={chip}
          disabled={!result}
          onClick={() => setBase(result)}
        >
          {km ? "កំណត់ជាគោល" : "Set regression baseline"}
        </button>
      </div>
      <div role="status" className="mt-3 space-y-2 wrap-anywhere">
        {result === null &&
          (km
            ? "ពិនិត្យ JSON លេខសម្គាល់ និងឈ្មោះម៉ូដែល។"
            : "Check JSON, unique IDs, required terms and matching model names.")}
        {base &&
          (km
            ? "បានកំណត់គោល។ កែចម្លើយ រួចវាយតម្លៃឡើងវិញ។"
            : "Baseline set. Edit the responses and score again.")}
        {base && result && base.criteria !== result.criteria && (
          <p>
            {km
              ? "ករណី ឬពាក្យគន្លឹះបានផ្លាស់ប្ដូរ។ សូមកំណត់គោលថ្មី។"
              : "Cases or criteria changed. Set a new baseline."}
          </p>
        )}
        {result?.ranking.map((r, i) => {
          const old =
            base?.criteria === result.criteria
              ? base.ranking.find((b) => b.model === r.model)
              : null;
          return (
            <div key={r.model} className="rounded-lg bg-secondary/50 p-3">
              <strong>
                #{i + 1} {r.model} · {r.mean}%
              </strong>{" "}
              · {km ? "ឆ្លងកាត់" : "Passed"}{" "}
              {r.cases.filter((n) => n >= threshold).length}/{r.cases.length}{" "}
              {old && " · Δ " + (r.mean - old.mean)}
              <p>
                {r.cases
                  .map(
                    (n, j) =>
                      result.ids[j] +
                      " " +
                      n +
                      "%" +
                      (old && old.cases[j] > n ? " ↓" : ""),
                  )
                  .join(" · ")}
              </p>
            </div>
          );
        })}
      </div>
    </details>
  );
}
