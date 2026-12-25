import { defineConfig, devices } from "@playwright/test";

/**
 * One real browser run of a full lesson. The unit tests prove the rules; this
 * proves the rules reach the screen a learner actually sees.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? "github" : "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    // A fake camera, so the paper boat lesson can be driven without a phone.
    launchOptions: {
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "android", use: { ...devices["Pixel 5"] } },
  ],
  webServer: {
    command: "npm run start -w @koavo/web -- -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env["CI"],
    timeout: 120_000,
  },
});
