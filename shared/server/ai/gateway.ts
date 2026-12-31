import "server-only";
import { setTimeout as pause } from "node:timers/promises";
import {
  recordCall,
  consumeOutput,
  outputCap,
  markCircuit,
  workload,
} from "./telemetry";
import { reserve } from "./limits";

const flash = "deepseek-flash";
const openAI = () => process.env.OPENAI_API_KEY?.trim();
const deepSeek = () => process.env.DEEPSEEK_API_KEY?.trim();
export const hasProvider = () => Boolean(openAI() || deepSeek());
const openAIModel = (name = workload()) =>
  process.env[
    "OPENAI_MODEL_" + name.toUpperCase().replaceAll("-", "_")
  ]?.trim() || "gpt-5.4-mini";

export const primaryModel = (name = workload()) =>
  openAI() && (!deepSeek() || name === "judge") ? openAIModel(name) : flash;

export function comparisonModel(name = workload()) {
  if (!deepSeek()) return null;
  if (openAI()) return openAIModel(name);
  const alt = process.env.LABS_COMPARE_MODEL?.trim();
  return alt && alt !== flash ? alt : null;
}
export class ModelExtractionError extends Error {
  constructor(
    readonly kind: "not-configured" | "budget" | "timeout" | "upstream",
  ) {
    super(kind);
  }
}

export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

const breakers = new Map<string, { failures: number; until: number }>();
function fail(model: string) {
  const failures = (breakers.get(model)?.failures ?? 0) + 1;
  const until = failures >= 3 ? Date.now() + 30000 : 0;
  breakers.set(model, { failures, until });
  if (until) markCircuit();
}
export function modelRates(model: string, name = workload()) {
  const prefix =
    openAI() && model === openAIModel(name)
      ? "LABS_OPENAI"
      : model === flash
        ? "LABS_DEEPSEEK"
        : "LABS_COMPARE";
  // Use peak uncached rates for Flash, even during discounted hours.
  const defaults =
    model === "gpt-5.4-mini" ? [0.75, 4.5] : model === flash ? [0.3, 1.2] : [];
  const input = Number(
    process.env[prefix + "_INPUT_USD_PER_MILLION"]?.trim() || defaults[0],
  );
  const output = Number(
    process.env[prefix + "_OUTPUT_USD_PER_MILLION"]?.trim() || defaults[1],
  );
  return { input, output };
}
async function reserveAttempt(
  messages: unknown,
  maxTokens: number,
  input: number,
  output: number,
  provider: string,
) {
  const usd = process.env.LABS_DAILY_USD_LIMIT?.trim();
  const total = process.env.AI_TOTAL_USD_LIMIT?.trim();
  const allowance =
    process.env[`AI_${provider.toUpperCase()}_USD_LIMIT`]?.trim();

  // Reserve a conservative estimate up front. Do not refund ambiguous failures.
  const bytes =
    usd || total || allowance
      ? new TextEncoder().encode(JSON.stringify(messages)).length
      : 0;
  const units = Math.max(
    1,
    Math.ceil((bytes + 256) * input + maxTokens * output),
  );
  if (
    (usd || total || allowance) &&
    (![input, output].every((n) => Number.isFinite(n) && n >= 0) ||
      !Number.isSafeInteger(units))
  )
    throw new ModelExtractionError("budget");
  // A depleted provider can be skipped. Shared limits always stop the request.
  const providerKey = `ai-total-${provider}`;
  const providerLimit = Math.floor(Number(allowance) * 1e6);
  if (allowance) {
    if (!Number.isSafeInteger(providerLimit) || providerLimit < 0)
      throw new ModelExtractionError("budget");
    if (
      units > providerLimit ||
      !(await reserve(providerKey, providerLimit, 0, units, true))
    )
      return false;
  }
  const configured = process.env.LABS_DAILY_CALL_LIMIT?.trim();
  const callLimit = configured ? Number(configured) : 600;
  if (
    !Number.isSafeInteger(callLimit) ||
    callLimit < 1 ||
    !(await reserve("ai-calls", callLimit, 86_400_000))
  )
    throw new ModelExtractionError("budget");

  for (const [amount, key, period] of [
    [usd, "ai-usd", 86_400_000],
    [total, "ai-total", 0],
  ] as const) {
    if (!amount) continue;
    const limit = Math.floor(Number(amount) * 1e6);
    if (
      !Number.isSafeInteger(limit) ||
      units > limit ||
      !(await reserve(key, limit, period, units))
    )
      throw new ModelExtractionError("budget");
  }
  // Recheck at reservation time in case another request took the last slot.
  return !allowance || reserve(providerKey, providerLimit, 0, units);
}

type Options = {
  temperature: number;
  maxTokens: number;
  stream?: boolean;
  tools?: unknown;
  tool_choice?: "auto" | "none";
  json?: boolean;
};
export async function complete<T>(
  model: string,
  messages: unknown[],
  signal: AbortSignal,
  options: Options,
  read: (response: Response, actual: string, maxTokens: number) => Promise<T>,
  canReplay = () => true,
): Promise<T> {
  const isGPT = !!openAI() && model === openAIModel();
  const targets = [{ provider: isGPT ? "OpenAI" : "DeepSeek", actual: model }];
  // Explicit comparisons stay on the requested provider. Only the default
  // branch can fail over, so a failed comparison never reruns the baseline.
  if (model === primaryModel() && openAI() && deepSeek()) {
    targets.push(
      isGPT
        ? { provider: "DeepSeek", actual: flash }
        : { provider: "OpenAI", actual: openAIModel() },
    );
  }
  let skippedForBudget = false;
  try {
    for (const [index, { provider, actual }] of targets.entries()) {
      const isOpenAI = provider === "OpenAI";
      const fallback = index > 0;
      const alternate = index + 1 < targets.length;
      const key = isOpenAI ? openAI() : deepSeek();
      if (!key) throw new ModelExtractionError("not-configured");
      const id = provider + "/" + actual;
      for (let attempt = 0; ; attempt++) {
        signal.throwIfAborted();
        if ((breakers.get(id)?.until ?? 0) > Date.now()) {
          markCircuit();
          break;
        }
        const maxTokens = Math.min(options.maxTokens, outputCap());
        if (maxTokens < 64) throw new ModelExtractionError("budget");
        const { input, output } = modelRates(actual);
        const reserved = await reserveAttempt(
          [messages, options.tools],
          maxTokens,
          input,
          output,
          provider,
        );
        if (!reserved) {
          skippedForBudget = true;
          break;
        }
        signal.throwIfAborted();
        recordCall(attempt > 0, provider, fallback && attempt === 0);
        const start = performance.now();
        // Once Byte emits text, let its original deadline govern the rest of the stream.
        const deadline = new AbortController();
        const timer = alternate
          ? setTimeout(
              () => {
                if (canReplay()) deadline.abort();
              },
              options.stream ? 9000 : 6000,
            )
          : undefined;
        const timeout = alternate
          ? AbortSignal.any([signal, deadline.signal])
          : signal;
        let response: Response | undefined;
        let ok = false;
        try {
          response = await fetch(
            isOpenAI
              ? "https://api.openai.com/v1/chat/completions"
              : "https://api.deepseek.com/chat/completions",
            {
              method: "POST",
              cache: "no-store",
              signal: timeout,
              redirect: "error",
              headers: {
                Authorization: "Bearer " + key,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: actual,
                messages,
                temperature: options.temperature,
                ...(isOpenAI
                  ? {
                      max_completion_tokens: maxTokens,
                      store: false,
                      reasoning_effort: "none",
                    }
                  : { max_tokens: maxTokens, thinking: { type: "disabled" } }),
                stream: options.stream,
                tools: options.tools,
                tool_choice: options.tool_choice,
                response_format: options.json
                  ? { type: "json_object" }
                  : undefined,
              }),
            },
          );
          if (!response.ok) {
            if (
              response.status < 500 &&
              ![401, 402, 404, 408, 429].includes(response.status)
            )
              throw new ModelExtractionError("upstream");
            throw new Error("unavailable");
          }
          const value = await read(response, actual, maxTokens);
          breakers.delete(id);
          ok = true;
          return value;
        } catch (error) {
          await response?.body?.cancel().catch(() => {});
          signal.throwIfAborted();
          if (error instanceof ModelExtractionError) throw error;
          fail(id);
          if (!canReplay()) throw new ModelExtractionError("upstream");
          if (!response || response.ok) consumeOutput(null, maxTokens);
          if (
            alternate ||
            !response ||
            response.status < 500 ||
            attempt >= 2 ||
            response.headers.has("retry-after")
          )
            break;
          await pause(200 * 2 ** attempt + Math.random() * 100, undefined, {
            signal,
          });
        } finally {
          clearTimeout(timer);
          if (process.env.AI_METRICS_LOG === "1")
            console.info(
              JSON.stringify({
                event: "ai_attempt",
                workload: workload(),
                provider,
                model: actual,
                fallback,
                status: response?.status,
                ok,
                ms: Math.round(performance.now() - start),
              }),
            );
        }
      }
    }
  } catch (error) {
    if (error instanceof ModelExtractionError) throw error;
    throw new ModelExtractionError(signal.aborted ? "timeout" : "upstream");
  }
  throw new ModelExtractionError(skippedForBudget ? "budget" : "upstream");
}
