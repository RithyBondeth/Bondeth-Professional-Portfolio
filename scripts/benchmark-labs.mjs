import { pathToFileURL } from "node:url";

const examples = [
  {
    en: "I'm Dara. Email dara@example.org. I need an AI chatbot urgently.",
    km: "ខ្ញុំឈ្មោះ Dara។ អ៊ីមែល dara@example.org។ ខ្ញុំត្រូវការកម្មវិធីជជែក AI ជាបន្ទាន់។",
    expected: {
      name: "Dara",
      email: "dara@example.org",
      service: "AI assistant",
      urgency: "high",
    },
  },
  {
    en: "I need a website for my shop. There is no rush.",
    km: "ខ្ញុំចង់បានគេហទំព័រសម្រាប់ហាងរបស់ខ្ញុំ។ មិនប្រញាប់ទេ។",
    expected: {
      name: null,
      email: null,
      service: "website development",
      urgency: "low",
    },
  },
];

// Keep the benchmark behind the application's normal budgets and validation.
// A fallback is a failed primary trial, never a second score for DeepSeek.
export async function benchmark(post) {
  const rows = [];
  for (const lang of ["en", "km"])
    for (const compare of [false, true]) {
      const provider = compare ? "DeepSeek" : "OpenAI";
      let completed = 0,
        correct = 0,
        ms = 0,
        cost = 0,
        fallbacks = 0,
        priced = 0;
      for (const example of examples) {
        try {
          const response = await post({
            input: example[lang],
            compare,
            repair: false,
          });
          if (Number(response.headers.get("X-Lab-Fallbacks")) > 0) {
            fallbacks++;
            continue;
          }
          if (
            !response.ok ||
            response.headers.get("X-Lab-Provider") !== provider
          )
            continue;
          const { data, meta } = await response.json();
          if (!Number.isFinite(meta?.totalMs)) continue;
          completed++;
          ms += meta.totalMs;
          if (response.headers.has("X-Lab-Cost-USD")) {
            cost += Number(response.headers.get("X-Lab-Cost-USD"));
            priced++;
          }
          correct += Object.entries(example.expected).filter(
            ([key, value]) => data?.[key] === value,
          ).length;
        } catch {
          /* Count unavailable or malformed responses as incomplete trials. */
        }
      }
      rows.push({
        lang,
        provider,
        completed: completed + "/" + examples.length,
        fallbacks,
        fieldAccuracy: completed
          ? Math.round((100 * correct) / (completed * 4)) + "%"
          : null,
        meanMs: completed ? Math.round(ms / completed) : null,
        estimatedUSD: priced === examples.length ? cost.toFixed(6) : null,
      });
    }
  return rows;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const rows = await benchmark((body) =>
    fetch("http://127.0.0.1:8888/api/labs/structured-output/model", {
      method: "POST",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    }),
  );
  console.table(rows);
  if (
    rows.some(
      (row) => row.completed !== examples.length + "/" + examples.length,
    )
  ) {
    console.error(
      "Incomplete benchmark. Check the local server, provider keys, service health and budgets.",
    );
    process.exitCode = 1;
  }
}
