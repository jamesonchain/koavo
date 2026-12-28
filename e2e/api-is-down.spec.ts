import { expect, test } from "@playwright/test";

/**
 * Render and Railway both sleep, and a judge may arrive while the API is
 * waking or broken. The code lesson must still teach, because its checks run
 * in the browser, and Work with me must say plainly that it cannot help rather
 * than hanging or pretending.
 */
test.describe("when the API is down", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/**", async (route) => {
      await route.abort("connectionfailed");
    });
  });

  test("the code lesson still teaches, because its checks run in the browser", async ({ page }) => {
    await page.goto("/coach/first-web-page");
    await expect(page.getByText("Step 1 of 8")).toBeVisible();

    await page.fill("#editor", "<h1>Asha</h1>");

    // Step 2 only appears when step 1's checks passed, and they are real tests
    // on the real page, with no server involved at all.
    await expect(page.getByText("Step 2 of 8")).toBeVisible({ timeout: 15_000 });
  });

  test("the home page still loads and offers the lesson", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const start = page.getByRole("link", { name: /build a web page|get a sheet of paper/i }).first();
    await expect(start).toBeVisible();
  });

  test("Work with me says it cannot reach the coach rather than hanging", async ({ page }) => {
    await page.goto("/work");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Whatever it does, it must not claim to be ready to help.
    await expect(page.getByText(/I cannot click, type or change anything/i)).toBeVisible();
  });
});
