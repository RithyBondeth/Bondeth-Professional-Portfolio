"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Rates = { input: number; output: number };
export const initialStats = {
  requests: 0,
  errors: 0,
  calls: 0,
  tokens: 0,
  usd: 0,
  unknown: 0,
  retries: 0,
  provider: "",
  fallbacks: 0,
  hits: 0,
  ms: 0,
  first: 0,
  live: "",
  issue: "",
};
export type Stats = typeof initialStats;
export type Policy = {
  cache: boolean;
  budget: number;
  cap: number;
  timeout: number;
};
export const defaults: Policy = {
  cache: false,
  budget: 2400,
  cap: 600,
  timeout: 19,
};

function createSession(rates: Rates | null) {
  const entries = new Map<string, { expires: number; value: unknown }>();
  const candidates = new WeakMap<object, () => void>();
  const active = new WeakMap<AbortSignal, Map<string, Promise<unknown>>>();
  const listeners = new Set<() => void>();
  let stats = initialStats;
  let policy = defaults;
  let generation = 0;
  const notify = () => listeners.forEach((fn) => fn());
  function update(delta: Partial<Stats>) {
    stats = { ...stats, ...delta };
    notify();
  }
  function purge() {
    entries.clear();
    generation++;
  }
  function cached<T>(key: string): T | undefined {
    if (!policy.cache) return;
    const entry = entries.get(key);
    if (!entry || entry.expires <= Date.now()) {
      entries.delete(key);
      return;
    }
    update({ hits: stats.hits + 1 });
    return entry.value as T;
  }
  function remember(key: string, value: unknown) {
    if (!policy.cache) return;
    if (entries.size >= 10) entries.delete(entries.keys().next().value!);
    entries.set(key, { expires: Date.now() + 300000, value });
  }
  function expire() {
    for (const [key, item] of entries)
      if (item.expires <= Date.now()) entries.delete(key);
  }
  return {
    rates,
    expire,
    purge,
    // Only the caller knows whether the domain response passed validation.
    accept(result: object) {
      candidates.get(result)?.();
      candidates.delete(result);
    },

    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    stats: () => stats,
    policy: () => policy,
    configure(patch: Partial<Policy>) {
      policy = { ...policy, ...patch };
      purge();
      notify();
    },
    reset() {
      purge();
      update(initialStats);
    },
    local<T>(key: string, compute: () => T): T {
      const hit = cached<T>(key);
      if (hit !== undefined) return hit;
      const result = compute();
      remember(key, result);
      return result;
    },
    async post<T>(
      path: string,
      data: unknown,
      signal: AbortSignal,
      live = false,
      branches = 1,
      variant = "",
    ): Promise<T> {
      signal.throwIfAborted();
      const body = JSON.stringify(data);
      const { cap, timeout, cache } = policy;
      const budget = Math.floor(policy.budget / branches);
      const key = JSON.stringify([path, body, cap, budget, variant]);
      const hit = cached<T>(key);
      if (hit !== undefined) return hit;
      let group = active.get(signal);
      if (!group) {
        group = new Map();
        active.set(signal, group);
      }
      const pending = group.get(key);
      // Independent stochastic prompt variants must remain independent.
      const share =
        path !== "prompt-playground" ||
        (data as { temperature: number }).temperature === 0;
      if (share && pending) return pending as Promise<T>;
      const epoch = generation;
      const send = async () => {
        let response: Response | undefined;
        let issue = "";
        let first = 0;
        const start = performance.now();
        const deadline = AbortSignal.timeout((live ? timeout : 8) * 1000);
        try {
          response = await fetch("/api/labs/" + path, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Lab-Output-Limit": String(cap),
              "X-Lab-Output-Budget": String(budget),
            },
            body,
            signal: AbortSignal.any([signal, deadline]),
          });
          first = performance.now() - start;
          const result = await response.json();
          if (
            !response.ok ||
            !result ||
            typeof result !== "object" ||
            Array.isArray(result)
          )
            throw new Error(result?.kind ?? "unavailable");
          signal.throwIfAborted();
          // Only reuse successful responses from instrumented lab endpoints.
          if (
            cache &&
            generation === epoch &&
            response.headers.has("X-Lab-Calls") &&
            result.outcome !== "failed"
          )
            candidates.set(result, () => {
              if (generation === epoch && !signal.aborted)
                remember(key, result);
            });
          return result as T;
        } catch (error) {
          issue = deadline.aborted
            ? "timeout"
            : error instanceof Error
              ? error.message
              : "unavailable";
          throw error;
        } finally {
          if (!signal.aborted) {
            const h = response?.headers;
            const count = (name: string) =>
              Number(h?.get("X-Lab-" + name) ?? 0) || 0;
            const circuit = h?.get("X-Lab-Circuit") === "open";
            const calls = count("Calls");
            update({
              requests: stats.requests + 1,
              errors: stats.errors + Number(!!issue),
              calls: stats.calls + calls,
              tokens: stats.tokens + count("Tokens"),
              provider: h?.get("X-Lab-Provider") || stats.provider,
              fallbacks: stats.fallbacks + count("Fallbacks"),
              retries: stats.retries + count("Retries"),
              usd: stats.usd + count("Cost-USD"),
              unknown:
                stats.unknown + Number(live && !h?.has("X-Lab-Cost-USD")),
              first,
              ms: performance.now() - start,
              live: !live
                ? stats.live
                : circuit && issue
                  ? "circuit"
                  : issue
                    ? issue === "budget" || issue === "rate"
                      ? "limited"
                      : "error"
                    : calls
                      ? "ok"
                      : stats.live,
              issue,
            });
          }
        }
      };
      const task = send();
      if (share) group.set(key, task);
      try {
        return await task;
      } finally {
        if (share) group.delete(key);
      }
    },
  };
}
const Context = createContext<ReturnType<typeof createSession> | null>(null);
export function LabSession({
  children,
  rates,
}: {
  children: ReactNode;
  rates: Rates | null;
}) {
  const [session] = useState(() => createSession(rates));
  useEffect(() => {
    const interval = setInterval(session.expire, 15000);
    return () => {
      clearInterval(interval);
      session.purge();
    };
  }, [session]);
  return <Context.Provider value={session}>{children}</Context.Provider>;
}
export function useSession() {
  const session = useContext(Context);
  if (!session) throw new Error("Missing lab session");
  return session;
}
