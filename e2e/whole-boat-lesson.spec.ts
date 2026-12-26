import { expect, test } from "@playwright/test";

/**
 * The paper boat, start to finish, confirmed by hand.
 *
 * This is the only path through all eight folds that does not need Clef, so it
 * is the only one that can run in CI for nothing. What it proves is worth
 * having on its own: that the lesson reaches its last fold rather than sticking
 * at fold five, and that a hand confirmed run is reported honestly, as zero
 * steps checked by camera, not as eight passes.
 *
 * Whether Clef can see a real fold is Gate 1's job and needs real photos.
 */

test("the whole paper boat lesson, eight folds, confirmed by hand", async ({ page }) => {
  test.slow();

  // No camera, the way a learner who refuses the permission has it. The lesson
  // must still run, which is the fallback the brief asks to be tested.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: () => Promise.reject(new Error("denied")) },
    });
  });

  await page.goto("/coach/paper-boat");
  await page.getByRole("button", { name: "Open the camera and start" }).click();
  await expect(page.getByText("I cannot open the camera")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Fold the sheet in half")).toBeVisible();

  for (let step = 1; step <= 8; step += 1) {
    await expect(page.getByText(`Step ${step} of 8`)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "It looks right to me" }).click();
  }

  await expect(page.getByText("That is the last step.")).toBeVisible({ timeout: 15_000 });

  // The honest part. Nothing was seen, so nothing is claimed as seen. A product
  // that said "8 of 8 steps checked by camera" here would be lying to a learner
  // about the one thing we promise.
  await expect(page.getByText("0 of 8 steps checked by camera")).toBeVisible();
});
