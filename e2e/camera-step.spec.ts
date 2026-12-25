import { expect, test } from "@playwright/test";

/**
 * The camera lesson, driven by Chrome's fake camera. The frames are a test
 * pattern, not a real paper boat, so this proves the screen, the watcher and
 * the fallbacks work. Whether Clef reads a real fold is Gate 1's job, and
 * that needs real photos.
 */

test.describe("the camera lesson", () => {
  test("asks before opening the camera and says what happens to the pictures", async ({ page }) => {
    await page.goto("/coach/paper-boat");

    await expect(page.getByRole("heading", { name: "Fold a paper boat" })).toBeVisible();
    await expect(page.getByText("looks at each step and then forgets the picture")).toBeVisible();
    await expect(page.getByText("Keep faces and private papers out of view")).toBeVisible();
    // The camera must not be open before it is asked for.
    await expect(page.getByText("Watching", { exact: true })).toBeHidden();
  });

  test("offers every language in its own script", async ({ page }) => {
    await page.goto("/coach/paper-boat");
    for (const name of ["English", "हिन्दी", "தமிழ்", "ಕನ್ನಡ"]) {
      await expect(page.getByRole("button", { name, exact: false })).toBeVisible();
    }
  });

  test("starts watching and shows the first step, with a stop button in reach", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "The fake camera is a Chrome flag.");
    await page.goto("/coach/paper-boat");
    await page.getByRole("button", { name: "Open the camera and start" }).click();

    await expect(page.getByText("Fold the sheet in half")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Watching", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    await expect(page.getByText("Step 1 of 8")).toBeVisible();
  });

  test("stop really stops watching", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "The fake camera is a Chrome flag.");
    await page.goto("/coach/paper-boat");
    await page.getByRole("button", { name: "Open the camera and start" }).click();
    await expect(page.getByText("Watching", { exact: true })).toBeVisible({ timeout: 15_000 });

    await page.getByRole("button", { name: "Stop" }).click();
    await expect(page.getByText("Not watching", { exact: true })).toBeVisible();
  });

  test("pausing stops watching and carrying on starts it again", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "The fake camera is a Chrome flag.");
    await page.goto("/coach/paper-boat");
    await page.getByRole("button", { name: "Open the camera and start" }).click();
    await expect(page.getByText("Watching", { exact: true })).toBeVisible({ timeout: 15_000 });

    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page.getByText("Not watching", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Carry on" }).click();
    await expect(page.getByText("Watching", { exact: true })).toBeVisible();
  });

  test("with no camera it offers a photo upload instead of giving up", async ({ page }) => {
    // Refuse the camera, the way a learner who denies the permission would.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          getUserMedia: () => Promise.reject(new Error("denied")),
          getDisplayMedia: () => Promise.reject(new Error("denied")),
        },
      });
    });
    await page.goto("/coach/paper-boat");
    await page.getByRole("button", { name: "Open the camera and start" }).click();

    await expect(page.getByText("I cannot open the camera")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByLabel("Upload a photo")).toBeAttached();
    // The lesson still runs: the step is spoken even with no camera at all.
    await expect(page.getByText("Fold the sheet in half")).toBeVisible();
  });

  test("a step can be confirmed by hand when the camera cannot be trusted", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: { getUserMedia: () => Promise.reject(new Error("denied")) },
      });
    });
    await page.goto("/coach/paper-boat");
    await page.getByRole("button", { name: "Open the camera and start" }).click();
    await expect(page.getByText("I cannot open the camera")).toBeVisible({ timeout: 15_000 });

    await page.getByRole("button", { name: "It looks right to me" }).click();
    await expect(page.getByText("Step 2 of 8")).toBeVisible();
  });
});
