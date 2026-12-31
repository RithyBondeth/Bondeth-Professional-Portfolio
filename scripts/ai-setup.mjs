import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseEnv } from "node:util";

const providers = [
  {
    key: "OPENAI_API_KEY",
    url: "https://api.openai.com/v1/models/gpt-5.4-mini",
    model: "gpt-5.4-mini",
  },
  {
    key: "DEEPSEEK_API_KEY",
    url: "https://api.deepseek.com/models",
    model: "deepseek-flash",
  },
];

// Read only the two assignments the owner edited. Never forward other .env entries.
export async function verifyKeys(source, request = fetch) {
  const config = parseEnv(source);
  const keys = providers.map(({ key }) => {
    const value = config[key]?.trim();
    if (!value || !/^sk-[A-Za-z0-9_-]{16,}$/.test(value))
      throw new Error(
        "Check " + key + " in .env. Paste the key alone after the equals sign.",
      );
    if (source.match(new RegExp("^\\s*" + key + "\\s*=", "gm"))?.length !== 1)
      throw new Error("Keep a single " + key + " assignment in .env.");
    return { key, value };
  });
  if (keys[0].value === keys[1].value || keys[1].value.startsWith("sk-proj-"))
    throw new Error(
      "Use distinct keys and verify that each is assigned to its provider.",
    );
  for (const [i, { key, url, model }] of providers.entries()) {
    let response;
    try {
      response = await request(url, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
        headers: { Authorization: "Bearer " + keys[i].value },
      });
    } catch {
      throw new Error(
        "Connection failed while checking " + model + ". Try again later.",
      );
    }
    if (!response.ok)
      throw new Error(
        key +
          " model check returned HTTP " +
          response.status +
          ". Check the key and model read permissions.",
      );
    const body = await response.json().catch(() => null);
    if (body?.id !== model && !body?.data?.some((item) => item.id === model))
      throw new Error(model + " was unavailable for this key.");
  }
  return keys;
}

export function syncProduction(keys, run = spawnSync) {
  for (const { key } of providers) {
    const input = keys.find((item) => item.key === key).value;
    const result = run(
      "vercel",
      [
        "env",
        "add",
        key,
        "production",
        "--project",
        "bondeth",
        "--scope",
        "rithybondeths-projects",
        "--sensitive",
        "--force",
        "--yes",
      ],
      { input, stdio: ["pipe", "ignore", "ignore"], timeout: 30000 },
    );
    if (result.status !== 0)
      throw new Error(
        "Could not save " +
          key +
          ". Check Vercel CLI login and project permissions, then rerun npm run ai:vercel.",
      );
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const keys = await verifyKeys(
      readFileSync(new URL("../.env", import.meta.url), "utf8"),
    );
    console.log(
      "Both models are visible. No completions were requested. Billing and generation permissions are untested.",
    );
    if (process.argv.includes("--vercel")) {
      syncProduction(keys);
      console.log(
        "Both production secrets saved. Deploy the updated code to activate them.",
      );
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
