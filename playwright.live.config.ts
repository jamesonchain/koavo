import { defineConfig, devices } from "@playwright/test";

/** The same lesson run, against whatever is actually deployed. */
export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: {
    baseURL: process.env["KOAVO_URL"] ?? "https://koavo.vercel.app",
    ...devices["Desktop Chrome"],
  },
});
