import { expect, test } from "@playwright/test";

/**
 * The home page promises a real check in the browser with no API call. These
 * run with every request to the API blocked, so if any of it ever started
 * needing the server, they fail.
 */
test.describe("the broken home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/**", (route) => route.abort("connectionfailed"));
  });

  test("starts broken and says so", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hero-editor")).toHaveValue("<h1>Learn it by doing it.<h1>");
    await expect(page.getByText("One character is missing. Find it.")).toBeVisible();
  });

  test("a wrong try gets a real hint, not a pass", async ({ page }) => {
    await page.goto("/");
    await page.fill("#hero-editor", "<h1>Learn it by doing it.<h2>");
    await expect(page.getByText(/missing its slash/i)).toBeVisible();
    await expect(page.getByText(/a real test checked that/i)).toBeHidden();
  });

  test("fixing it passes, with the API down", async ({ page }) => {
    await page.goto("/");
    await page.fill("#hero-editor", "<h1>Learn it by doing it.</h1>");
    await expect(page.getByText(/a real test checked that/i)).toBeVisible();
  });

  test("the win changes the headline, and only after the check passes", async ({ page }) => {
    await page.goto("/");
    const won = page.getByRole("heading", { name: /you fixed it/i });
    // Both headlines are in the page from the start so the swap moves nothing,
    // so this proves the hidden one is really hidden from a screen reader too.
    await expect(won).toBeHidden();
    await expect(page.getByRole("heading", { name: /our homepage is broken/i })).toBeVisible();

    await page.fill("#hero-editor", "<h1>Learn it by doing it.</h1>");
    await expect(won).toBeVisible();
    await expect(page.getByRole("heading", { name: /our homepage is broken/i })).toBeHidden();
  });

  test("both ways in and a way past are always there", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /build a web page now/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /help me with my work/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /skip, show me the site/i })).toBeVisible();
  });
});

test("on a phone the missing character can be tapped, not typed", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the taps are offered on small screens only");
  await page.goto("/");
  await page.getByRole("button", { name: "/", exact: true }).click();
  await expect(page.getByText(/a real test checked that/i)).toBeVisible();
});
