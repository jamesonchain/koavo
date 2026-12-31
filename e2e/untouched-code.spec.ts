import { expect, test } from "@playwright/test";

/**
 * Python basics opened with a correction already on screen, about its own
 * starter code: "Nothing is being printed", four seconds in, before the
 * learner had done anything.
 *
 * A correction is for work somebody did. Until they change the code, there is
 * nothing of theirs to correct, and this is checked on every code lesson, not
 * only the one it was found on.
 */
const lessons = [
  { id: "first-web-page", steps: 8, waits: 4_000 },
  { id: "sql-basics", steps: 6, waits: 20_000 },
  // Pyodide is 15 MB, so give it long enough to load and judge.
  { id: "python-basics", steps: 6, waits: 40_000 },
] as const;

for (const lesson of lessons) {
  test(`${lesson.id} does not correct code nobody has touched`, async ({ page }) => {
    test.setTimeout(lesson.waits + 60_000);
    await page.goto(`/coach/${lesson.id}`);
    await expect(page.getByText(`Step 1 of ${lesson.steps}`)).toBeVisible();

    // Long past the 700ms the coach waits for typing to stop, and long enough
    // for the slowest engine to load, run the starter code and judge it.
    await page.waitForTimeout(lesson.waits);

    await expect(page.getByTestId("coach-fix")).toHaveCount(0);
    await expect(page.getByTestId("coach-step")).toBeVisible();
    await expect(page.getByText(`Step 1 of ${lesson.steps}`)).toBeVisible();
  });
}

test("a correction still comes once the learner has written something wrong", async ({ page }) => {
  await page.goto("/coach/python-basics");
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
  await page.locator("#editor").fill("print 'hello'");
  await expect(page.getByTestId("coach-fix")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Put your text inside brackets.")).toBeVisible();
});

test("each runtime says what its own output panel holds", async ({ page }) => {
  const said = async (lessonId: string): Promise<string> => {
    await page.goto(`/coach/${lessonId}`);
    const note = page.getByTestId("code-output").locator("xpath=following-sibling::p").first();
    return (await note.textContent()) ?? "";
  };

  const page1 = await said("first-web-page");
  const rows = await said("sql-basics");
  const printed = await said("python-basics");

  // A missing key comes back as itself, and "coach.rowsNote" holds the word
  // rows, so the shape of a key is checked before its words are.
  for (const note of [page1, rows, printed]) {
    expect(note, "a missing key renders as the key itself").not.toMatch(/^coach\./);
    expect(note.length).toBeGreaterThan(20);
  }
  expect(page1).toContain("page you are writing");
  expect(rows).toContain("rows the database sent back");
  expect(printed).toContain("What Python printed");
  expect(new Set([page1, rows, printed]).size, "three runtimes, three notes").toBe(3);
});

test("the output note is in Hindi when the lesson is", async ({ page }) => {
  // The lesson screen has no site header, so the choice is made before it.
  await page.goto("/");
  await page.selectOption("#site-language", "hi");
  await page.goto("/coach/sql-basics");
  const note = page.getByTestId("code-output").locator("xpath=following-sibling::p").first();
  await expect(note).toHaveText(/डेटाबेस/);
});
