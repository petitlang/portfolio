import { defineConfig } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

/*
 * End-to-end tests run against the built static site (`pnpm build` first),
 * served by `wrangler dev` exactly as Cloudflare serves it.
 *
 * HEADLESS=false SLOWMO=500 pnpm test:e2e   watch the browser, slowly
 * PW_CHANNEL=chrome                          use the installed Chrome
 */
const port = Number(process.env.E2E_PORT ?? 8788);

const testDir = defineBddConfig({
  features: "tests/e2e/features/*.feature",
  steps: ["tests/e2e/fixtures.ts", "tests/e2e/steps/*.ts"],
});

export default defineConfig({
  testDir,
  outputDir: "test-results",
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // A trace for every test, passed or failed: a test can pass for the wrong reason.
    trace: "on",
    channel: process.env.PW_CHANNEL || undefined,
    headless: process.env.HEADLESS !== "false",
    launchOptions: { slowMo: Number(process.env.SLOWMO ?? 0) },
  },
  webServer: {
    command: `pnpm exec wrangler dev --ip 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}/fr/`,
    reuseExistingServer: false,
    env: { WRANGLER_SEND_METRICS: "false" },
    timeout: 60_000,
  },
});
