import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./visual-tests",
  testMatch: "**/*.visual.ts",
  outputDir: "./node_modules/.cache/playwright-results",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4179",
    browserName: "chromium",
    viewport: { width: 1000, height: 3000 },
    deviceScaleFactor: 1,
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4179 --strictPort",
    url: "http://127.0.0.1:4179/addition",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
