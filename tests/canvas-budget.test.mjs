import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const code = ts.transpileModule(
  readFileSync(
    new URL("../shared/lib/canvas-budget.ts", import.meta.url),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;

function budget(cores, compact = false) {
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    navigator: { hardwareConcurrency: cores },
    window: { matchMedia: () => ({ matches: compact }) },
  });
  return exports.canvasBudget(30, 20);
}

test("limited cores and compact screens start with a lower draw rate", () => {
  const desktop = budget(8);
  assert.ok(budget(4).interval > desktop.interval);
  assert.ok(budget(8, true).interval > desktop.interval);
});

test("a busy canvas backs off and recovers independently", () => {
  const busy = budget(8);
  const idle = budget(8);
  const initial = busy.interval;
  for (let i = 0; i < 20; i++) busy.record(25);
  assert.ok(busy.interval > initial * 2);
  assert.ok(busy.interval <= 100);
  assert.equal(idle.interval, initial);
  for (let i = 0; i < 20; i++) busy.record(1);
  assert.equal(busy.interval, initial);
});
