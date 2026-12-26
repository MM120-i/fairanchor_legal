import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    {
      name: "firefox",
      use: { browserName: "firefox" },
      testIgnore: "**/axe.spec.ts",
    },
    {
      name: "webkit",
      use: { browserName: "webkit" },
      testIgnore: "**/axe.spec.ts",
    },
  ],
  timeout: 60_000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3100",
    headless: true,
    screenshot: "only-on-failure",
  },
  reporter: "list",
});
