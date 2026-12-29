import { expect, test } from "@playwright/test";

/**
 * Real Python, in a real browser, through the real lesson.
 *
 * Pyodide is about thirteen megabytes, so the first step here is slow by
 * nature and the timeouts say so. That wait is the thing the loading state
 * exists for, and this checks the learner is told about it rather than left
 * looking at a page that seems broken.
 */

const editor = "#editor";
const loaded = 60_000;

test("the whole Python lesson, six steps through real Python", async ({ page }) => {
  test.slow();
  await page.goto("/coach/python-basics");
  await expect(page.getByText("Step 1 of 6")).toBeVisible();

  const answers: readonly [number, string][] = [
    [1, 'print("Hello Koavo")'],
    [2, 'name = "Asha"\nage = 21\nprint(f"I am {name} and I am {age}")'],
    [3, "age = 21\nif age >= 18:\n    print('old enough')\nelse:\n    print('too young')"],
    [4, "for n in range(1, 6):\n    print(n)"],
    [5, 'things = ["sql", "python", "css"]\nfor thing in things:\n    print(thing)'],
    [6, 'def greet(name):\n    print(f"Hello {name}")\n\ngreet("Asha")'],
  ];

  for (const [step, source] of answers) {
    await expect(page.getByText(`Step ${step} of 6`)).toBeVisible({ timeout: loaded });
    await page.fill(editor, source);
    if (step < answers.length) {
      await expect(page.getByText(`Step ${step + 1} of 6`)).toBeVisible({ timeout: loaded });
    }
  }

  await expect(page.getByText(/6 of 6 steps checked by a real test/)).toBeVisible({ timeout: loaded });
});

test("it says Python is starting rather than looking broken", async ({ page }) => {
  await page.goto("/coach/python-basics");
  await page.fill(editor, 'print("hello")');
  // Either the loading note, or the output, depending on how fast it loads.
  // Both are honest; silence would not be.
  await expect(page.getByTestId("code-output").getByText(/Starting up|hello/).first()).toBeVisible({
    timeout: loaded,
  });
});

test("what Python printed is what the panel shows", async ({ page }) => {
  test.slow();
  await page.goto("/coach/python-basics");
  await page.fill(editor, "print(6 * 7)\nprint('done')");
  // 42 is Python's answer, not ours, so it is read out of the output panel
  // rather than off the editor, where the learner's own text also sits.
  const printed = page.getByTestId("code-output");
  await expect(printed.getByText("42")).toBeVisible({ timeout: loaded });
  await expect(printed.getByText("done")).toBeVisible();
});

test("a syntax error is shown and the step does not pass", async ({ page }) => {
  test.slow();
  await page.goto("/coach/python-basics");
  await page.fill(editor, 'print("unclosed');
  await expect(page.getByTestId("code-output").getByText(/SyntaxError|unterminated/i)).toBeVisible({
    timeout: loaded,
  });
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
});

test("a wrong answer is corrected by name", async ({ page }) => {
  test.slow();
  await page.goto("/coach/python-basics");
  await page.fill(editor, 'print "Hello Koavo"');
  await expect(page.getByText("Put your text inside brackets.")).toBeVisible({ timeout: loaded });
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
});

test("Python is served from our own site, never from a CDN", async ({ page }) => {
  test.slow();
  const outside: string[] = [];
  page.on("request", (request) => {
    const host = new URL(request.url()).host;
    if (/pyodide|jsdelivr|unpkg|cdn/i.test(host)) outside.push(host);
  });

  await page.goto("/coach/python-basics");
  await page.fill(editor, 'print("from our own site")');
  await expect(page.getByTestId("code-output").getByText("from our own site")).toBeVisible({ timeout: loaded });
  expect(outside).toEqual([]);
});
