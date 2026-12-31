import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  outputDir: "./tmp/playwright",
  use: {
    baseURL: "http://127.0.0.1:18992",
    channel: process.env.PLAYWRIGHT_CHANNEL,
    timezoneId: "America/Los_Angeles",
  },
  webServer: {
    // Enable live controls for intercepted requests without using real credentials.
    env: { DEEPSEEK_API_KEY: "playwright-mock", OPENAI_API_KEY: "" },
    command: "npm run start -- --hostname 127.0.0.1 --port 18992",
    url: "http://127.0.0.1:18992/en/blog",
  },
});
