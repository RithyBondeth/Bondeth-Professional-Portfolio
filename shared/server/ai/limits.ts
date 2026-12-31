import "server-only";
import { reserveLocalTotal } from "./total-budget";
import { createHmac } from "node:crypto";
import { rateLimit } from "@/shared/server/rate-limit";

// Absolute windows allow separate instances to agree on both the key and expiry.
export async function reserve(
  key: string,
  limit: number,
  period = 60_000,
  units = 1,
  checkOnly = false,
) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const now = Date.now();
  // A zero period denotes the non-renewing project budget.
  const end = period ? (Math.floor(now / period) + 1) * period : 0;
  const bucket = `labs:v1:${key}:${end}`;
  if (!url && !token) {
    if (!period) return reserveLocalTotal(limit, units, key, checkOnly);
    return rateLimit(bucket, limit, end - now, units).allowed;
  }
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
      period
        ? "local n=redis.call('INCRBY',KEYS[1],ARGV[2]); redis.call('PEXPIREAT',KEYS[1],ARGV[1]); return n"
        : checkOnly
          ? "return tonumber(redis.call('GET',KEYS[1]) or 0)+tonumber(ARGV[2])"
          : "local n=tonumber(redis.call('GET',KEYS[1]) or 0); if n+tonumber(ARGV[2])>tonumber(ARGV[3]) then return 0 end; return redis.call('INCRBY',KEYS[1],ARGV[2])",
      1,
      "labs:v1:" + createHmac("sha256", token).update(bucket).digest("hex"),
      end,
      units,
      limit,
    ]),
  });
  if (!response.ok) throw new Error("Limit service unavailable");
  const { result } = await response.json();
  if (!period && result === 0) return false;
  if (!Number.isSafeInteger(result) || result < 1)
    throw new Error("Invalid counter");
  return result <= limit;
}
