import { expect, test } from "@playwright/test";

/**
 * The laptop judge moment. A learner types a heading and the coach passes the
 * step; they break it on purpose and the coach names the mistake. Nothing here
 * touches Sarvam: code is judged by real tests, so this runs free and offline.
 */

const editor = "#editor";

test.describe("the first code step", () => {
  test("passes correct work and moves on", async ({ page }) => {
    await page.goto("/coach/first-web-page");
    await expect(page.getByText("Add a heading with your name in it.")).toBeVisible();

    await page.fill(editor, "<!doctype html><html><body><h1>Asha Kumar</h1></body></html>");

    // The step passes and the coach moves to the paragraph.
    await expect(page.getByText("Checked and correct.")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("Now add a paragraph under the heading.")).toBeVisible();
    await expect(page.getByText("Step 2 of 8")).toBeVisible();
  });

  test("does not pass an empty heading", async ({ page }) => {
    await page.goto("/coach/first-web-page");
    await page.fill(editor, "<!doctype html><html><body><h1></h1></body></html>");

    await page.waitForTimeout(2000);
    await expect(page.getByText("Checked and correct.")).toBeHidden();
    await expect(page.getByText("Step 1 of 8")).toBeVisible();
  });

  test("does not pass a heading written with the wrong tag", async ({ page }) => {
    await page.goto("/coach/first-web-page");
    await page.fill(editor, "<!doctype html><html><body><h2>Asha Kumar</h2></body></html>");

    await page.waitForTimeout(2000);
    await expect(page.getByText("Checked and correct.")).toBeHidden();
    await expect(page.getByText("Step 1 of 8")).toBeVisible();
  });

  test("accepts any correct way of writing the heading", async ({ page }) => {
    await page.goto("/coach/first-web-page");
    await page.fill(editor, '<!doctype html><html><body><H1 class="name">  Priya  </H1></body></html>');
    await expect(page.getByText("Checked and correct.")).toBeVisible({ timeout: 10_000 });
  });

  test("climbs the hint ladder without giving the answer away", async ({ page }) => {
    await page.goto("/coach/first-web-page");

    await page.getByRole("button", { name: "I am stuck" }).click();
    const firstHint = page.getByText("A heading tells a reader what the page is about.");
    await expect(firstHint).toBeVisible();

    await page.getByRole("button", { name: "Another hint" }).click();
    await expect(page.getByText("Look at the editor on the left")).toBeVisible();
  });

  test("the preview shows the learner's page", async ({ page }) => {
    await page.goto("/coach/first-web-page");
    await page.fill(editor, "<!doctype html><html><body><h1>Asha Kumar</h1></body></html>");
    const frame = page.frameLocator('iframe[title="Your page"]');
    await expect(frame.locator("h1")).toHaveText("Asha Kumar");
  });
});

test("a long line scrolls sideways, so the line numbers keep pointing at the right line", async ({
  page,
}) => {
  await page.goto("/coach/first-web-page");
  const editor = page.locator("#editor");
  await editor.fill(`<h1>${"a page about me ".repeat(12)}</h1>\n<p>second line</p>`);

  const overflows = await editor.evaluate((node) => {
    const area = node as HTMLTextAreaElement;
    return area.scrollWidth > area.clientWidth;
  });
  expect(overflows).toBe(true);

  // The real test of the bug: the second line of code and the number 2 beside
  // it have to sit on the same row. While lines wrapped, one long line took
  // several rows in the text and one in the gutter, so every number below it
  // pointed at the wrong line, which is worse than useless when the coach is
  // naming a line.
  const codeRow = await page.locator('[data-code-line="2"]').boundingBox();
  const numberRow = await page.locator('[data-gutter-line="2"]').boundingBox();
  expect(codeRow).not.toBeNull();
  expect(numberRow).not.toBeNull();
  expect(Math.abs((codeRow?.y ?? 0) - (numberRow?.y ?? 0))).toBeLessThan(3);
});

test("passing a step folds the sheet and ticks it", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  const count = page.getByText("/ 8").first();
  await expect(count).toContainText("0 / 8");

  await page.locator("#editor").fill("<h1>Riya Sharma</h1>");
  await expect(count).toContainText("1 / 8");
  // The tick is drawn over the sheet, and it is a picture: the words beside
  // it are what a screen reader is given.
  await expect(page.getByText("steps passed")).toBeAttached();
});

/**
 * A browser repairs <h1>James<h1> into a closed heading with a second one
 * inside it, so every test about the heading goes green and the step used to
 * pass with the bug still on the page.
 *
 * Three things have to hold at once, and each was separately broken: the step
 * must not pass, the first correction must still be on screen five seconds
 * later rather than being cut off by a second judging of the same code, and
 * the chalk must be on the learner's own line rather than on <html>.
 */
const brokenPage = [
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

const fixedPage = brokenPage.replace("<h1>James<h1>", "<h1>James</h1>");

test("a heading the browser repairs is still corrected, and the right line is marked", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  await expect(page.getByText("Add a heading with your name in it.")).toBeVisible();

  await page.fill(editor, brokenPage);

  // The correction arrives and the step does not move on.
  const correction = page.locator("p.text-instruction").first();
  await expect(correction).toContainText(/closing tag|never closed|close/i, { timeout: 15_000 });
  await expect(page.getByText("Step 1 of 8")).toBeVisible();
  await expect(page.getByText("Checked and correct.")).toBeHidden();

  // The chalk is on the line the learner typed, not on <html> or <body>.
  const marked = page.locator("[data-marked='true']");
  await expect(marked).toHaveCount(1);
  await expect(marked).toContainText("<h1>James<h1>");

  // No check may read as passed while a fix is on screen.
  await expect(page.locator("li .text-pass")).toHaveCount(0);

  // The same fix is still there five seconds on, not replaced by a second
  // judging of code that never changed.
  const saidFirst = await correction.textContent();
  await page.waitForTimeout(5000);
  await expect(correction).toHaveText(saidFirst ?? "");
  await expect(page.getByText("Step 1 of 8")).toBeVisible();

  // Adding the slash passes the step.
  await page.fill(editor, fixedPage);
  await expect(page.getByText("Checked and correct.")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
});
