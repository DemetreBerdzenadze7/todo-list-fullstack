import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// every test runs in UTC, so dates and times are the same on every computer
process.env.TZ = "UTC";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // same as "paths" in tsconfig.json: "@/lib/error" -> "./lib/error"
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // unit + component tests only; __tests__/e2e is for Playwright
    include: ["__tests__/**/*.test.{ts,tsx}"],
    // fake backend address, so the tests can check the exact URL axios gets
    env: { NEXT_PUBLIC_API_URL: "http://api.test/api" },
  },
});
