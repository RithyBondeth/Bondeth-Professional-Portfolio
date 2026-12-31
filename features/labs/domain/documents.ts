import { words } from "./semantic";

export const maxText = 30000;
export function analyzeDocument(text: string, size: number, query: string) {
  const normalized = text.trim().normalize("NFC");
  const chunks: string[] = [];
  const segments = new Intl.Segmenter("km", { granularity: "grapheme" });
  let count = 0,
    chunk = "";
  for (const { segment } of segments.segment(normalized)) {
    if (count === size) {
      chunks.push(chunk);
      count = 0;
      chunk = "";
    }
    chunk += segment;
    count++;
  }
  if (chunk) chunks.push(chunk);
  const sources = normalized.split("\f");
  const evidence = sources.flatMap((source, index) =>
    source
      .split(/\n+|(?<=[.!?])\s+|(?<=។)/u)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((line) => ({ line, source: index + 1 })),
  );
  const lines = evidence.map((row) => row.line);
  const terms = lines.map((line) => [...new Set(words(line))]);
  const freq = new Map<string, number>();
  for (const list of terms)
    for (const term of list) freq.set(term, 1 + (freq.get(term) ?? 0));
  const targets = new Set(words(query));
  const summary = lines
    .map((line, i) => {
      const score =
        terms[i].reduce(
          (n, t) =>
            n + (targets.size ? Number(targets.has(t)) : (freq.get(t) ?? 0)),
          0,
        ) / Math.sqrt(terms[i].length || 1);
      return { line, i, score, source: evidence[i].source };
    })
    .filter((r) => !targets.size || r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i);
  const collect = (pattern: RegExp) =>
    [...new Set(normalized.match(pattern) ?? [])].slice(0, 15);
  const fields = {
    dates: collect(/[0-9០-៩]{1,4}[-/][0-9០-៩]{1,2}[-/][0-9០-៩]{1,4}/g),
    amounts: collect(
      /(?:\$|USD|KHR|៛)\s*[0-9០-៩]+(?:[,.][0-9០-៩]+)*|[0-9០-៩][0-9០-៩,.]*\s*(?:USD|KHR|រៀល|ដុល្លារ|៛)/gi,
    ),
    emails: collect(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi),
  };
  return {
    tables: sources.flatMap((s, i) =>
      extractTables(s).map((rows) => ({ source: i + 1, rows })),
    ),
    sourceCount: sources.length,
    chunks,
    summary,
    fields,
    keywords: [...freq]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word]) => word),
  };
}

// Delimited text only. Quoted commas and doubled quotes stay inside cells.
function cells(line: string, delimiter: string) {
  const row: string[] = [];
  let cell = "",
    quoted = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') {
      if (quoted && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (line[i] === delimiter && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else cell += line[i];
  }
  row.push(cell.trim());
  return quoted ? [] : row;
}
export function extractTables(source: string) {
  const rows = source.split(/\r?\n/);
  const tables: string[][][] = [];
  for (let i = 0; i < rows.length - 1 && tables.length < 5; i++) {
    const delimiter = ["\t", "|", ","].find(
      (c) => rows[i].includes(c) && rows[i + 1].includes(c),
    );
    if (!delimiter) continue;
    const header = cells(rows[i], delimiter);
    if (header.length < 2 || header.length > 12) continue;
    const table = [header];
    while (i + 1 < rows.length && table.length <= 20) {
      const row = cells(rows[i + 1], delimiter);
      if (row.length !== header.length) break;
      table.push(row);
      i++;
    }
    if (table.length > 1) tables.push(table);
  }
  return tables;
}
