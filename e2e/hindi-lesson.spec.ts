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

/**
 * The same repaired heading as in code-step.spec.ts, for a learner who reads
 * Hindi. A correction that arrives in English, or one cut off mid sentence,
 * is worse here than in English: there is nothing else on the screen they can
 * fall back on to work out what went wrong.
 */
test("a repaired heading is corrected in Hindi, and stays on screen", async ({ page }) => {
  const broken = [
    "<!doctype html>",
    "<html>",
    "  <head>",
    "    <title>About me</title>",
    "  </head>",
    "  <body>",
    "    <h1>James<h1>",
    "  </body>",
    "</html>",
  ].join("\n");

  await page.goto("/");
  await page.getByRole("button", { name: "हिन्दी" }).first().click();

  await page.goto("/coach/first-web-page");
  await expect(page.getByText("स्टेप 1 / 8")).toBeVisible();

  await page.fill("#editor", broken);

  const correction = page.locator("p.text-instruction").first();
  await expect(correction).toHaveText(/[\u0900-\u097F]/, { timeout: 15_000 });
  await expect(page.getByText("स्टेप 1 / 8")).toBeVisible();

  const marked = page.locator("[data-marked='true']");
  await expect(marked).toHaveCount(1);
  await expect(marked).toContainText("<h1>James<h1>");

  await expect(page.locator("li .text-pass")).toHaveCount(0);

  const saidFirst = await correction.textContent();
  await page.waitForTimeout(5000);
  await expect(correction).toHaveText(saidFirst ?? "");
  await expect(page.getByText("स्टेप 1 / 8")).toBeVisible();

  await page.fill("#editor", broken.replace("<h1>James<h1>", "<h1>James</h1>"));
  await expect(page.getByText("स्टेप 2 / 8")).toBeVisible({ timeout: 15_000 });
});
