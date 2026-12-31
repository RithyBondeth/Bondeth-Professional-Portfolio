import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";

type Stats = {
  providers: string[];
  fallbacks: number;
  name: string;
  calls: number;
  retries: number;
  cap: number;
  remaining: number;
  circuit: boolean;
  reported: number;
  tokens: number;
  costUsd: number | null;
};
const requests = new AsyncLocalStorage<Stats>();
export function outputCap() {
  const stats = requests.getStore();
  return stats ? Math.min(stats.cap, stats.remaining) : 600;
}
export function consumeOutput(reported: unknown, reserved: number) {
  const stats = requests.getStore();
  if (stats)
    stats.remaining -=
      typeof reported === "number" &&
      Number.isSafeInteger(reported) &&
      reported >= 0
        ? reported
        : reserved;
}
export function markCircuit() {
  const stats = requests.getStore();
  if (stats) stats.circuit = true;
}
export function recordCall(
  retry: boolean,
  provider: string,
  fallback: boolean,
) {
  const stats = requests.getStore();
  if (stats) {
    stats.calls++;
    stats.providers.push(provider);
    if (fallback) stats.fallbacks++;
    if (retry) stats.retries++;
  }
}
export function recordUsage(tokens: number, costUsd: number | null) {
  const stats = requests.getStore();
  if (!stats) return;
  stats.reported++;
  stats.tokens += tokens;
  stats.costUsd =
    stats.costUsd === null || costUsd === null ? null : stats.costUsd + costUsd;
}

// Per-request counters keep concurrent runs separate, including repair calls.
export function observe(
  name: string,
  handler: (request: Request) => Promise<Response>,
) {
  return async function POST(request: Request) {
    const cap = Number(request.headers.get("X-Lab-Output-Limit"));
    const budget = Number(request.headers.get("X-Lab-Output-Budget"));
    const stats: Stats = {
      name,
      providers: [],
      fallbacks: 0,
      remaining:
        Number.isInteger(budget) && budget >= 64 && budget <= 2400
          ? budget
          : 2400,
      retries: 0,
      circuit: false,
      cap: Number.isInteger(cap) && cap >= 64 && cap <= 600 ? cap : 600,
      calls: 0,
      reported: 0,
      tokens: 0,
      costUsd: 0,
    };
    const start = performance.now();
    const response = await requests.run(stats, handler, request);
    const ms = Math.round(performance.now() - start);
    if (stats.calls !== stats.reported) stats.costUsd = null;
    response.headers.set("Server-Timing", "lab;dur=" + ms);
    response.headers.set("X-Lab-Retries", String(stats.retries));
    if (stats.circuit) response.headers.set("X-Lab-Circuit", "open");
    if (stats.providers.length)
      response.headers.set(
        "X-Lab-Provider",
        [...new Set(stats.providers)].join(", "),
      );
    response.headers.set("X-Lab-Fallbacks", String(stats.fallbacks));
    response.headers.set("X-Lab-Calls", String(stats.calls));
    response.headers.set("X-Lab-Tokens", String(stats.tokens));
    if (stats.costUsd !== null)
      response.headers.set("X-Lab-Cost-USD", String(stats.costUsd));
    if (process.env.LABS_METRICS_LOG === "1") {
      console.info(
        JSON.stringify({
          event: "lab_request",
          status: response.status,
          ms,
          ...stats,
        }),
      );
    }
    return response;
  };
}

export function selectWorkload(
  name: "voice" | "ai-guardrails" | "semantic-search" | "document-intelligence",
) {
  const stats = requests.getStore();
  if (stats) stats.name = name;
}
export function workload() {
  return requests.getStore()?.name ?? "byte";
}
