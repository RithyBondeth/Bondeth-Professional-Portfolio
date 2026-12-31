import "server-only";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";

// One append per reservation, with no messages, keys or visitor identifiers.
// Recheck after appending: even concurrent processes must see their own
// reservation in the ledger before dispatch. A collision can deny both.
export function reserveLocalTotal(
  limit: number,
  units: number,
  key = "ai-total",
  checkOnly = false,
) {
  const file =
    key === "ai-total-DeepSeek"
      ? ".ai-budget/deepseek"
      : key === "ai-total-OpenAI"
        ? ".ai-budget/openai"
        : ".ai-budget/reservations";
  mkdirSync(".ai-budget", { recursive: true, mode: 0o700 });
  function spent() {
    try {
      const lines = readFileSync(file, "utf8").trim().split("\n");
      return lines.reduce((total, line) => {
        const amount = Number(line);
        if (!Number.isSafeInteger(amount) || amount <= 0)
          throw new Error("Invalid AI budget ledger");
        return total + amount;
      }, 0);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return 0;
      throw error;
    }
  }
  if (spent() + units > limit) return false;
  if (checkOnly) return true;
  appendFileSync(file, units + "\n", { mode: 0o600 });
  return spent() <= limit;
}
