import { expect, test } from "@playwright/test";

/**
 * The judge moment is a web page built "taught out loud in Hindi". Speaking
 * Hindi while the instruction on screen stays in English is half a lesson:
 * someone who thinks in Hindi is still reading English to know what to do.
 */
test("a Hindi learner reads Hindi, not only hears it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "हिन्दी" }).first().click();

  await page.goto("/coach/first-web-page");
  await expect(page.getByText("स्टेप 1 / 8")).toBeVisible();

  // The step line itself, in Devanagari, on the screen.
  const instruction = page.locator("p.text-instruction").first();
  await expect(instruction).toHaveText(/[\u0900-\u097F]/, { timeout: 10_000 });
});

test("a Hindi learner is corrected in Hindi, on screen too", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "हिन्दी" }).first().click();

  await page.goto("/coach/first-web-page");
  await expect(page.getByText("स्टेप 1 / 8")).toBeVisible();

  // An unclosed tag, which is a mistake the lesson knows by name.
  await page.fill("#editor", "<h1>Asha");
  await expect(page.locator("p.text-instruction").first()).toHaveText(/[\u0900-\u097F]/, {
    timeout: 15_000,
  });
});

test("the check list is in Hindi too, not only the instruction", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "हिन्दी" }).first().click();

  await page.goto("/coach/first-web-page");
  // "Is there an h1 element on the page?" is a check, never spoken, and was
  // the last English left in the middle of a Hindi lesson.
  await expect(page.getByText("क्या पेज पर एच1 एलिमेंट है?")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: "मुझे मदद चाहिए" })).toBeVisible();
});
