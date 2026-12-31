import "server-only";
import { createHmac } from "node:crypto";
import { rateLimit } from "@/shared/server/rate-limit";

// Absolute windows allow separate instances to agree on both the key and expiry.
export async function reserve(
  key: string,
  limit: number,
  period = 60_000,
  units = 1,
) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const now = Date.now();
  const end = (Math.floor(now / period) + 1) * period;
  const bucket = `labs:v1:${key}:${end}`;
  if (!url && !token) return rateLimit(bucket, limit, end - now, units).allowed;
  if (!url?.startsWith("https://") || !token)
    throw new Error("Incomplete limit configuration");
  const response = await fetch(url, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(2000),
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      "local n=redis.call('INCRBY',KEYS[1],ARGV[2]); redis.call('PEXPIREAT',KEYS[1],ARGV[1]); return n",
      1,
      "labs:v1:" + createHmac("sha256", token).update(bucket).digest("hex"),
      end,
      units,
    ]),
  });
  if (!response.ok) throw new Error("Limit service unavailable");
  const { result } = await response.json();
  if (!Number.isSafeInteger(result) || result < 1)
    throw new Error("Invalid counter");
  return result <= limit;
}
