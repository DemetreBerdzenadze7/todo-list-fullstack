import { defineConfig } from "@playwright/test";

// E2E tests run against the real app: Next.js (3000) + Express (5001) + MongoDB.
// If the servers are already running (npm run dev / npm run start:dev), they are reused.
export default defineConfig({
  testDir: "./__tests__/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  // the dev server + remote MongoDB get slow with many browsers at once
  workers: 2,
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  // deletes every test user (email ends with @e2e.test) after the run
  globalTeardown: "./__tests__/e2e/global-teardown.ts",
  use: {
    baseURL: "http://localhost:3000",
    // Playwright's own Chromium (install once: npx playwright install chromium).
    // The normal Chrome app on macOS sometimes closes itself in the middle of a test.
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "npm run start",
      cwd: "../back",
      // GET /api/todos without a token answers 401, which means the server is up
      url: "http://localhost:5001/api/todos",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run dev",
      url: "http://localhost:3000/sign-in",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
