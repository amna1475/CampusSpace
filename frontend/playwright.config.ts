import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Set E2E_BASE_URL to test an app that is already running somewhere else.
const externalUrl = process.env.E2E_BASE_URL;
const baseURL = externalUrl ?? "http://localhost:3000";

// For API_BASE_URL, the backend that the frontend uses
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apiUrl = process.env.API_BASE_URL ?? "http://localhost:4000";

export default defineConfig({
  testDir: "./tests/e2e",
  // Pages are compiled on their first visit when the tests run against "npm run dev".
  timeout: 120_000,
  expect: { timeout: 30_000 },
  workers: 2,
  use: { baseURL, actionTimeout: 30_000, trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Set to msedge or chrome to use an installed browser instead of downloading one
        channel: process.env.PLAYWRIGHT_CHANNEL,
      },
    },
  ],
  // The real backend and frontend: reused if they are running, otherwise started for the tests
  webServer: externalUrl
    ? undefined
    : [
        {
          command: "npm run dev",
          cwd: "../backend",
          url: `${apiUrl}/api/v1/health`,
          reuseExistingServer: true,
        },
        { command: "npm run dev", url: baseURL, reuseExistingServer: true },
      ],
});
