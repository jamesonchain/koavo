import { expect, test } from "@playwright/test";

/**
 * An outline is a skill nobody has written. The one thing you can do with it
 * is ask a model for a draft, and that has to be your decision: pressing the
 * link must fill the box and stop there, with no call made.
 */
test("an outline sends you to Learn anything with the skill already typed", async ({ page }) => {
  const asked: string[] = [];
  await page.route("**/api/learn-anything/**", async (route) => {
    asked.push(route.request().url());
    await route.abort();
  });

  await page.goto("/skills");
  await page.getByTestId("draft-git").click();

  await expect(page).toHaveURL(/\/learn-anything\?skill=/);
  await expect(page.locator("#skill")).toHaveValue(/Git/);
  await expect(page.getByTestId("from-outline")).toBeVisible();
  expect(asked, "landing on the page must not ask a model anything").toEqual([]);
});

test("every outline has a way to see a draft", async ({ page }) => {
  await page.goto("/skills");
  for (const id of ["git", "tie", "conversation"]) {
    await expect(page.getByTestId(`draft-${id}`)).toBeVisible();
  }
});

test("the draft link is there in Hindi too", async ({ page }) => {
  await page.goto("/skills");
  await page.selectOption("#site-language", "hi");
  await expect(page.getByTestId("draft-tie")).toBeVisible();
  await page.getByTestId("draft-tie").click();
  await expect(page.locator("#skill")).toHaveValue(/tie/i);
});
