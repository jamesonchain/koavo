import { expect, test } from "@playwright/test";

/**
 * A lesson filled the window with no way out but the browser's back button,
 * and leaving mid step threw away typed work without a word. The finish
 * screen was a dead end in the same way.
 */

const editor = "#editor";
const heading = '<!doctype html><html><body><h1>Asha Kumar</h1></body></html>';

test("there is a way home from the first moment of a lesson", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  await expect(page.getByTestId("leave-lesson")).toBeVisible();
});

test("leaving with nothing typed does not stop to ask", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  // Any dialog here would be a failure, so refuse every one.
  page.on("dialog", (dialog) => void dialog.dismiss());
  await page.getByTestId("leave-lesson").click();
  await expect(page).toHaveURL(/\/$/);
});

test("leaving with work in progress asks first, and staying keeps the work", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  await page.fill(editor, "<!doctype html><html><body><h1>Half a nam");

  let asked = "";
  page.once("dialog", (dialog) => {
    asked = dialog.message();
    void dialog.dismiss();
  });
  await page.getByTestId("leave-lesson").click();

  expect(asked).toContain("Leave this lesson?");
  await expect(page).toHaveURL(/\/coach\/first-web-page/);
  await expect(page.locator(editor)).toHaveValue(/Half a nam/);
});

test("saying yes to the question really leaves", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  await page.fill(editor, "<!doctype html><html><body><h1>Half a nam");
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByTestId("leave-lesson").click();
  await expect(page).toHaveURL(/\/$/);
});

test("the question is asked in the language the lesson is being taught in", async ({ page }) => {
  await page.goto("/");
  await page.selectOption("#site-language", "hi");
  await page.goto("/coach/first-web-page");
  await page.fill(editor, "<!doctype html><html><body><h1>Aadha naam");

  let asked = "";
  page.once("dialog", (dialog) => {
    asked = dialog.message();
    void dialog.dismiss();
  });
  await page.getByTestId("leave-lesson").click();
  expect(asked).toContain("यह पाठ छोड़ दें?");
});

test("switching language mid lesson keeps the code and the step", async ({ page }) => {
  await page.goto("/coach/first-web-page");
  await page.fill(editor, heading);
  await expect(page.getByText("Now add a paragraph under the heading.")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("Step 2 of 8")).toBeVisible();

  await page.evaluate(() => {
    window.localStorage.setItem("koavo.language.v1", "hi");
    window.dispatchEvent(new StorageEvent("storage", { key: "koavo.language.v1", newValue: "hi" }));
  });

  // The instruction is now Hindi, the typed page is untouched, the step held.
  await expect(page.getByText("अब हेडिंग के नीचे एक पैराग्राफ जोड़िए।")).toBeVisible();
  await expect(page.locator(editor)).toHaveValue(heading);
  await expect(page.getByText("स्टेप 2 / 8")).toBeVisible();
});
