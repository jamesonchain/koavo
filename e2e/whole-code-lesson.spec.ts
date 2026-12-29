import { expect, test } from "@playwright/test";

/**
 * The web page skill, start to finish.
 *
 * The per step tests next door prove one step passes and one step fails. This
 * proves the lesson actually ends: that eight steps in a row each hand over to
 * the next and the learner reaches "You built a web page".
 *
 * A lesson that passes step one and silently sticks at step six is the failure
 * this catches, and no amount of unit testing the engine would find it, because
 * the engine does not know what the tests in the browser make of real HTML.
 *
 * Nothing here touches Sarvam. Code is judged by real tests, so this is free.
 */

const editor = "#editor";

/**
 * The page as a learner would have it after each step, written the way a
 * learner would write it rather than the way the checks are phrased. Each entry
 * is the whole document, because that is what the editor holds.
 */
const afterEachStep: readonly { readonly step: number; readonly html: string }[] = [
  {
    step: 1,
    html: `<!doctype html><html><head><title>About me</title></head><body>
<h1>Asha Kumar</h1>
</body></html>`,
  },
  {
    step: 2,
    html: `<!doctype html><html><head><title>About me</title></head><body>
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
</body></html>`,
  },
  {
    step: 3,
    html: `<!doctype html><html><head><title>About me</title></head><body>
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
<ul><li>Reading</li><li>Cricket</li><li>Cooking</li></ul>
</body></html>`,
  },
  {
    step: 4,
    html: `<!doctype html><html><head><title>About me</title></head><body>
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
<ul><li>Reading</li><li>Cricket</li><li>Cooking</li></ul>
<img src="photo.jpg" alt="A photo of me at my desk">
</body></html>`,
  },
  {
    step: 5,
    html: `<!doctype html><html><head><title>About me</title></head><body>
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
<ul><li>Reading</li><li>Cricket</li><li>Cooking</li></ul>
<img src="photo.jpg" alt="A photo of me at my desk">
<a href="https://example.com">My college</a>
</body></html>`,
  },
  {
    step: 6,
    html: `<!doctype html><html><head><title>About me</title>
<style>
body { background: #faf7f2; color: #1a1714; font-family: Georgia, serif; }
</style>
</head><body>
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
<ul><li>Reading</li><li>Cricket</li><li>Cooking</li></ul>
<img src="photo.jpg" alt="A photo of me at my desk">
<a href="https://example.com">My college</a>
</body></html>`,
  },
  {
    step: 7,
    html: `<!doctype html><html><head><title>About me</title>
<style>
body { background: #faf7f2; color: #1a1714; font-family: Georgia, serif; }
.card { padding: 24px; border-radius: 12px; background: white; }
</style>
</head><body>
<div class="card">
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
<ul><li>Reading</li><li>Cricket</li><li>Cooking</li></ul>
<img src="photo.jpg" alt="A photo of me at my desk">
<a href="https://example.com">My college</a>
</div>
</body></html>`,
  },
  {
    step: 8,
    html: `<!doctype html><html><head><title>About me</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body { background: #faf7f2; color: #1a1714; font-family: Georgia, serif; }
.card { padding: 24px; border-radius: 12px; background: white; max-width: 480px; }
</style>
</head><body>
<div class="card">
<h1>Asha Kumar</h1>
<p>I am learning to build web pages in Chennai.</p>
<ul><li>Reading</li><li>Cricket</li><li>Cooking</li></ul>
<img src="photo.jpg" alt="A photo of me at my desk">
<a href="https://example.com">My college</a>
</div>
</body></html>`,
  },
];

test("the whole web page lesson, eight steps to a finished page", async ({ page }) => {
  test.slow(); // eight checked steps, each waiting for the tests to settle
  await page.goto("/coach/first-web-page");
  await expect(page.getByText("Step 1 of 8")).toBeVisible();

  for (const { step, html } of afterEachStep) {
    await expect(page.getByText(`Step ${step} of 8`)).toBeVisible({ timeout: 15_000 });
    await page.fill(editor, html);

    if (step < afterEachStep.length) {
      // It moved on, which only happens when every check of this step passed.
      await expect(page.getByText(`Step ${step + 1} of 8`)).toBeVisible({ timeout: 15_000 });
    }
  }

  // The last step passing ends the lesson.
  await expect(page.getByText("You built a web page.")).toBeVisible({ timeout: 15_000 });
  // And it says how it was checked, because that is the claim we make.
  await expect(page.getByText(/8 of 8 steps checked by a real test/)).toBeVisible();

  // The finish screen is not a dead end: three ways on, all of them working.
  const finish = page.getByTestId("finish-actions");
  await expect(finish.getByRole("link", { name: "Back to home" })).toBeVisible();
  await expect(finish.getByRole("link", { name: "Try another skill" })).toBeVisible();
  await expect(finish.getByTestId("do-it-again")).toBeVisible();

  // Do it again really starts over, from an empty page at step one.
  await finish.getByTestId("do-it-again").click();
  await expect(page.getByText("Step 1 of 8")).toBeVisible();
  await expect(page.locator(editor)).not.toHaveValue(/Asha Kumar/);

});

test("the finish screen speaks the language the lesson was taught in", async ({ page }) => {
  test.slow();
  await page.goto("/");
  await page.selectOption("#site-language", "hi");
  await page.goto("/coach/first-web-page");

  for (const { step, html } of afterEachStep) {
    await expect(page.getByText(`स्टेप ${step} / 8`)).toBeVisible({ timeout: 15_000 });
    await page.fill(editor, html);
    if (step < afterEachStep.length) {
      await expect(page.getByText(`स्टेप ${step + 1} / 8`)).toBeVisible({ timeout: 15_000 });
    }
  }

  await expect(page.getByText("आपने एक वेब पेज बना लिया।")).toBeVisible({ timeout: 15_000 });
  const finish = page.getByTestId("finish-actions");
  await expect(finish.getByRole("link", { name: "होम पर वापस" })).toBeVisible();
  await expect(finish.getByRole("link", { name: "कोई और कौशल आज़माएँ" })).toBeVisible();
  await expect(finish.getByTestId("do-it-again")).toHaveText("फिर से करें");

  // And home really is home.
  await finish.getByRole("link", { name: "होम पर वापस" }).click();
  await expect(page).toHaveURL(/\/$/);
});
