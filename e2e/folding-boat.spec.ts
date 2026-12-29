import { expect, test, type Page } from "@playwright/test";

/**
 * The sheet from the hero folds into a boat as the page scrolls, naming one
 * way of watching per fold. These scroll it by hand rather than by wheel, so
 * they say nothing about how it feels, only that every fold is reached and
 * that the boat really arrives at the end.
 */

/** Where the folding section starts, and how far it scrolls. */
async function foldRange(page: Page) {
  const sticky = page.locator("div.sticky").first();
  const box = await sticky.evaluate((el) => {
    const parent = el.parentElement;
    if (!parent) throw new Error("the folding section has no scroll track");
    return { top: parent.getBoundingClientRect().top + window.scrollY, height: parent.offsetHeight };
  });
  const viewport = page.viewportSize();
  return { top: box.top, span: box.height - (viewport?.height ?? 0) };
}

async function scrollTo(page: Page, fraction: number) {
  const { top, span } = await foldRange(page);
  await page.evaluate(([t, s, f]) => window.scrollTo(0, t + s * f), [top, span, fraction] as const);
  await page.waitForTimeout(200);
}

test.describe("the sheet folds into a boat", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/**", (route) => route.abort("connectionfailed"));
    await page.goto("/");
  });

  test("every fold names one way of watching, in order", async ({ page }) => {
    const caption = page.locator("div.sticky").first();
    await scrollTo(page, 0.01);
    await expect(caption.getByText("One sheet of paper")).toBeVisible();

    for (const [fraction, way] of [
      [0.2, "Code"],
      [0.38, "Screen"],
      [0.55, "Camera"],
      [0.72, "Voice"],
    ] as const) {
      await scrollTo(page, fraction);
      // Scoped to the folding stage: the same words name the cards below it.
      await expect(caption.getByText(way, { exact: true })).toBeVisible();
    }
  });

  test("it ends as a boat you can pick up", async ({ page }) => {
    await scrollTo(page, 0.99);
    const stage = page.locator("div.sticky").first();
    await expect(stage.getByText("A paper boat")).toBeVisible();
    await expect(stage.getByText("Drag the boat.")).toBeVisible();
  });

  test("there is a way on at the end, for somebody who never scrolls", async ({ page }) => {
    // Motion can be off, or a reader can skip the whole section, so the way
    // into the product is never inside the folds.
    await expect(page.getByRole("link", { name: /start with a web page/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /see all the skills/i })).toBeVisible();
  });
});
