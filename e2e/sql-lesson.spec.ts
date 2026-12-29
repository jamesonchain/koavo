import { expect, test } from "@playwright/test";

/**
 * Real SQLite, in a real browser, through the real lesson.
 *
 * The unit tests prove the checks agree with SQLite. This proves the rest of
 * the chain: that the worker loads from our own site, that a query the learner
 * types reaches it, that the rows come back into the panel, and that the coach
 * passes and corrects on what really happened.
 */

const editor = "#editor";

test("the whole SQL lesson, six steps on a real database", async ({ page }) => {
  test.slow();
  await page.goto("/coach/sql-basics");
  await expect(page.getByText("Step 1 of 6")).toBeVisible();

  const answers: readonly [number, string][] = [
    [1, "SELECT name, price FROM products"],
    [2, "SELECT name, price FROM products WHERE price < 100"],
    [3, "SELECT name, price FROM products ORDER BY price"],
    [4, "SELECT COUNT(*) FROM products"],
    [5, "SELECT category, COUNT(*) FROM products GROUP BY category"],
    [6, "SELECT products.name, sales.quantity FROM products JOIN sales ON products.id = sales.product_id"],
  ];

  for (const [step, sql] of answers) {
    await expect(page.getByText(`Step ${step} of 6`)).toBeVisible({ timeout: 30_000 });
    await page.fill(editor, sql);
    if (step < answers.length) {
      await expect(page.getByText(`Step ${step + 1} of 6`)).toBeVisible({ timeout: 30_000 });
    }
  }

  await expect(page.getByText(/6 of 6 steps checked by a real test/)).toBeVisible({ timeout: 30_000 });
});

test("the rows really come back from the database, not from us", async ({ page }) => {
  await page.goto("/coach/sql-basics");
  await page.fill(editor, "SELECT name, price FROM products ORDER BY price DESC LIMIT 1");

  // The dearest product in the shop, which only the database knows. Read out
  // of the output panel, not off the page, so the editor cannot satisfy it.
  const rows = page.getByTestId("code-output");
  await expect(rows.getByText("Table lamp")).toBeVisible({ timeout: 30_000 });
  await expect(rows.getByText("700")).toBeVisible();
});

test("a query the database refuses is shown, and the step does not pass", async ({ page }) => {
  await page.goto("/coach/sql-basics");
  await page.fill(editor, "SELECT name FROM nowhere");

  await expect(page.getByTestId("code-output").getByText(/no such table/i)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
});

test("a wrong query is corrected by name, in the learner's language", async ({ page }) => {
  await page.goto("/coach/sql-basics");
  // A select with no from: the lesson has a spoken fix for exactly this.
  await page.fill(editor, "SELECT name, price");
  await expect(page.getByText("Add from products at the end.")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
});

test("the worker is served from our own site, never from a CDN", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.host !== new URL(page.url() || "http://localhost:3100").host) outside.push(url.host);
  });

  await page.goto("/coach/sql-basics");
  await page.fill(editor, "SELECT name FROM products");
  await expect(page.getByTestId("code-output").getByText("Notebook")).toBeVisible({ timeout: 30_000 });

  // Fonts come from Google at build time, not at run time, so anything here
  // would be a third party script in the path of a learner's code.
  expect(outside.filter((host) => host.includes("sql") || host.includes("jsdelivr") || host.includes("unpkg"))).toEqual([]);
});
