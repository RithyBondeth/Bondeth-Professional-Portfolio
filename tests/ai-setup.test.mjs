import assert from "node:assert/strict";
import { test } from "node:test";
import { verifyKeys, syncProduction } from "../scripts/ai-setup.mjs";

const first = "sk-proj-" + "x".repeat(32);
const second = "sk-" + "y".repeat(32);
const input = [
  "OTHER=private",
  "OPENAI_API_KEY=" + first,
  "DEEPSEEK_API_KEY=" + second,
].join("\n");
test("AI setup validates both names before contacting any provider", async () => {
  let calls = 0;
  for (const source of [
    "",
    input.replace(second, ""),
    input.replace(second, first),
    input + "\nOPENAI_API_KEY=" + first,
    input.replace(first, "your_key_here"),
  ]) {
    await assert.rejects(
      verifyKeys(source, () => {
        calls++;
      }),
    );
  }
  assert.equal(calls, 0);
});
test("AI setup isolates credentials and sends only the two secrets via stdin to production", async () => {
  const queries = [];
  const keys = await verifyKeys(input, async (url, options) => {
    queries.push([url, options.headers.Authorization]);
    assert.equal(options.redirect, "error");
    return Response.json(
      queries.length === 1
        ? { id: "gpt-5.4-mini" }
        : { data: [{ id: "deepseek-flash" }] },
    );
  });
  assert.deepEqual(queries, [
    ["https://api.openai.com/v1/models/gpt-5.4-mini", "Bearer " + first],
    ["https://api.deepseek.com/models", "Bearer " + second],
  ]);
  const calls = [];
  syncProduction(keys, (cmd, args, options) => {
    assert.equal(cmd, "vercel");
    assert.ok(args.includes("--sensitive"));
    assert.equal(args[3], "production");
    assert.equal(args[args.indexOf("--project") + 1], "bondeth");
    assert.ok(!args.join(" ").includes("sk-"));
    calls.push([args[2], options.input]);
    return { status: 0 };
  });
  assert.deepEqual(calls, [
    ["OPENAI_API_KEY", first],
    ["DEEPSEEK_API_KEY", second],
  ]);
});
test("AI setup suppresses provider and CLI diagnostics that could contain secrets", async () => {
  await assert.rejects(
    verifyKeys(input, () => {
      throw new Error(first);
    }),
    /Connection failed while checking gpt-5.4-mini\. Try again later\.$/,
  );
  await assert.rejects(
    verifyKeys(input, () => new Response(second, { status: 401 })),
    /OPENAI_API_KEY model check returned HTTP 401/,
  );
  assert.throws(
    () =>
      syncProduction([{ key: "OPENAI_API_KEY", value: first }], () => ({
        status: 1,
        stderr: second,
      })),
    /Could not save OPENAI_API_KEY/,
  );
});
