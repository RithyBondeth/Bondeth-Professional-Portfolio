import "server-only";
import { getClientId } from "@/shared/server/rate-limit";
import { observe } from "./telemetry";
import { reserve } from "./limits";
import { ModelExtractionError } from "./provider";

type Payload = Record<string, unknown>;
export function field(value: unknown, max: number) {
  return typeof value === "string" && value.length <= max ? value.trim() : "";
}
const maxBytes = 40_960; // Includes escaped Unicode for both 3,000-character candidates.
async function readPayload(request: Request): Promise<Payload | null> {
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes)
    return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0,
    text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  const body = JSON.parse(text + decoder.decode());
  return body && typeof body === "object" && !Array.isArray(body) ? body : null;
}

export function labRoute(
  name: string,
  run: (body: Payload, signal: AbortSignal) => unknown,
  live = false,
) {
  return observe(name, async (request: Request) => {
    const json = (value: unknown, status = 200, headers = {}) =>
      Response.json(value, {
        status,
        headers: { "Cache-Control": "no-store", ...headers },
      });
    try {
      if (!(await reserve(`${name}:${getClientId(request)}`, live ? 8 : 30))) {
        return json({ error: "Too many requests", kind: "rate" }, 429, {
          "Retry-After": String(60 - (Math.floor(Date.now() / 1000) % 60)),
        });
      }
      const body = await readPayload(request).catch(() => null);
      const result = body ? await run(body, request.signal) : null;
      return result == null
        ? json({ error: "Invalid input", kind: "invalid" }, 400)
        : json(result);
    } catch (error) {
      const kind =
        error instanceof ModelExtractionError ? error.kind : "unavailable";
      return json(
        { error: "Lab unavailable", kind },
        kind === "timeout" ? 504 : kind === "upstream" ? 502 : 503,
      );
    }
  });
}
