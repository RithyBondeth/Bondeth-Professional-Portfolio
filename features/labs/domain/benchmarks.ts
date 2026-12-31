function object(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
function kind(v: unknown) {
  return v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
}
const types = [
  "object",
  "array",
  "string",
  "boolean",
  "integer",
  "number",
  "null",
];
// Deliberately bounded JSON Schema subset. Reject unsupported constraints.
export function checkSchema(
  schema: unknown,
  candidate: unknown,
  expected: unknown,
) {
  const issues: string[] = [];
  const fields: { path: string; match: boolean }[] = [];
  let visits = 0;
  function visit(
    node: unknown,
    value: unknown,
    reference: unknown,
    path: string,
    depth: number,
    check = true,
  ) {
    if (
      !object(node) ||
      ++visits > 500 ||
      depth > 8 ||
      typeof node.type !== "string" ||
      !types.includes(node.type)
    )
      throw Error("schema");
    const allowed =
      node.type === "object"
        ? ["properties", "required", "additionalProperties"]
        : node.type === "array"
          ? ["items"]
          : [];
    if (Object.keys(node).some((k) => k !== "type" && !allowed.includes(k)))
      throw Error("keyword");
    const valid =
      node.type === "integer"
        ? Number.isInteger(value)
        : kind(value) === node.type;
    if (check && !valid) issues.push(path + " → " + node.type);
    if (node.type === "object") {
      const props = node.properties,
        required = node.required ?? [];
      if (
        !object(props) ||
        !Array.isArray(required) ||
        required.some(
          (k) => typeof k !== "string" || !Object.hasOwn(props, k),
        ) ||
        ("additionalProperties" in node &&
          typeof node.additionalProperties !== "boolean")
      )
        throw Error("object");
      const actual = object(value) ? value : {},
        ref = object(reference) ? reference : {};
      for (const [k, child] of Object.entries(props)) {
        const present = Object.hasOwn(actual, k);
        if (check && valid && !present && required.includes(k))
          issues.push(path + "." + k + " → required");
        visit(
          child,
          present ? actual[k] : undefined,
          Object.hasOwn(ref, k) ? ref[k] : undefined,
          path + "." + k,
          depth + 1,
          check && present,
        );
      }
      if (check && node.additionalProperties === false)
        for (const key of Object.keys(actual))
          if (!Object.hasOwn(props, key))
            issues.push(path + "." + key + " → additionalProperties");
    } else if (node.type === "array") {
      const actual = Array.isArray(value) ? value : [],
        ref = Array.isArray(reference) ? reference : [];
      if (Array.isArray(reference))
        fields.push({
          path: path + ".length",
          match: valid && actual.length === ref.length,
        });
      for (let i = 0; i < Math.max(1, actual.length, ref.length); i++)
        visit(
          node.items,
          actual[i],
          ref[i],
          path + "[" + i + "]",
          depth + 1,
          check && i < actual.length,
        );
    } else if (reference !== undefined)
      fields.push({ path, match: valid && value === reference });
  }
  visit(schema, candidate, expected, "$", 0);
  return { issues, fields };
}

export function coverage(text: string, terms: string[]) {
  const normalized = text.normalize("NFKC").toLowerCase();
  const unique = [
    ...new Set(
      terms
        .map((t) => t.trim().normalize("NFKC").toLowerCase())
        .filter(Boolean),
    ),
  ];
  const missing = unique.filter((t) => !normalized.includes(t));
  return {
    missing,
    percent: unique.length
      ? Math.round(100 * (1 - missing.length / unique.length))
      : null,
  };
}

export function evaluateDataset(raw: string, threshold: number) {
  if (raw.length > 50000) throw Error();
  const rows: unknown = JSON.parse(raw);
  if (!Array.isArray(rows) || !rows.length || rows.length > 50) throw Error();
  const scores = new Map<
    string,
    { total: number; passed: number; cases: number[] }
  >();
  const ids = new Set<string>();
  for (const row of rows) {
    if (
      !object(row) ||
      typeof row.id !== "string" ||
      !row.id.trim() ||
      ids.has(row.id) ||
      !object(row.outputs) ||
      !Array.isArray(row.required) ||
      !row.required.length ||
      row.required.length > 30 ||
      row.required.some((t) => typeof t !== "string" || !t.trim())
    )
      throw Error();
    ids.add(row.id);
    const entries = Object.entries(row.outputs);
    if (
      !entries.length ||
      entries.length > 8 ||
      (ids.size > 1 && entries.length !== scores.size)
    )
      throw Error();
    for (const [model, text] of entries) {
      if (
        !model.trim() ||
        typeof text !== "string" ||
        (ids.size > 1 && !scores.has(model))
      )
        throw Error();
      const score = coverage(text, row.required).percent!;
      const item = scores.get(model) ?? { total: 0, passed: 0, cases: [] };
      item.total += score;
      item.passed += Number(score >= threshold);
      item.cases.push(score);
      scores.set(model, item);
    }
  }
  return {
    ids: [...ids],
    criteria: JSON.stringify(rows.map(({ id, required }) => [id, required])),
    ranking: [...scores]
      .map(([model, item]) => ({
        model,
        ...item,
        mean: Math.round(item.total / rows.length),
      }))
      .sort((a, b) => b.mean - a.mean),
  };
}

export function expandTemplate(template: string, variables: string) {
  if (!variables.trim() && !/{{(?!input}})/.test(template)) return template;
  try {
    const vars: unknown = JSON.parse(variables || "{}");
    if (
      !object(vars) ||
      variables.length > 1500 ||
      Object.keys(vars).length > 10 ||
      Object.entries(vars).some(
        ([k, v]) =>
          k === "input" ||
          !/^\w{1,32}$/.test(k) ||
          typeof v !== "string" ||
          v.includes("{{"),
      )
    )
      return null;
    const result = template.replace(/{{([^{}]*)}}/g, (token, key) => {
      if (key === "input") return token;
      if (!Object.hasOwn(vars, key)) throw Error();
      return String(vars[key]);
    });
    return result.length <= 1000 &&
      !result.replace("{{input}}", "").includes("{{")
      ? result
      : null;
  } catch {
    return null;
  }
}
