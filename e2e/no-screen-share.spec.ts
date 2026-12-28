import { expect, test } from "@playwright/test";

/**
 * Phone browsers have no getDisplayMedia at all. The button must say so, not
 * sit there doing nothing: a judge who taps it and sees no change has hit a
 * dead end with nothing to try next.
 */
test("without screen sharing, Work with me says so instead of doing nothing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(MediaDevices.prototype, "getDisplayMedia", {
      configurable: true,
      value: undefined,
    });
  });

  await page.goto("/work");
  await page.getByRole("button", { name: /share a window and start/i }).click();

  await expect(page.getByText(/phone browsers cannot share a screen/i)).toBeVisible({
    timeout: 10_000,
  });
  // And it must offer something that does work here.
  await expect(page.getByText(/type your question/i)).toBeVisible();
});
