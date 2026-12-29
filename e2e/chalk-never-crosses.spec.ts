import { expect, test, type Page } from "@playwright/test";

/**
 * Chalk drawn across a word reads as a correction, or worse as a crossing out.
 * One sweep once ran through the language buttons and made three languages
 * look struck off, on a page whose whole promise is eleven languages.
 *
 * So this is not a look at a screenshot. Every chalk stroke's box is compared
 * with the box of every word and every control on the board, at the three
 * widths the page is built for.
 */

const widths = [
  { name: "a laptop", width: 1280, height: 860 },
  { name: "a tablet", width: 834, height: 1112 },
  { name: "a phone", width: 360, height: 640 },
];

async function crossings(page: Page) {
  return page.evaluate(() => {
    const chalk = document.querySelector("[data-chalk]");
    const board = chalk?.parentElement;
    if (!chalk || !board) return ["no chalk was drawn at all"];
    const strokes = [...chalk.querySelectorAll("path")].map((p) => p.getBoundingClientRect());
    if (strokes.length === 0) return ["no chalk was drawn at all"];

    const solid = "h1,h2,h3,p,a,button,input,textarea,select,label,li,img,iframe,[data-solid]";
    const hit: string[] = [];
    for (const node of board.querySelectorAll(solid)) {
      if (node.closest("[data-chalk]")) continue;
      const box = node.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) continue;
      for (const stroke of strokes) {
        const overlaps =
          stroke.left < box.right &&
          stroke.right > box.left &&
          stroke.top < box.bottom &&
          stroke.bottom > box.top;
        if (overlaps) {
          hit.push(`${node.tagName.toLowerCase()} "${(node.textContent ?? "").trim().slice(0, 24)}"`);
          break;
        }
      }
    }
    return hit;
  });
}

/**
 * Two marks laid on top of each other read as one smudge. The small drawings
 * went in the margins, which is exactly where the long sweeps run, so a star
 * landed on a squiggle on a wide screen.
 */
async function smudges(page: Page) {
  return page.evaluate(() => {
    const chalk = document.querySelector("[data-chalk]");
    if (!chalk) return ["no chalk was drawn at all"];
    // Every mark is drawn twice, a full weight pass and a thinner one, which
    // is what gives chalk its uneven edge. The second pass is the same path,
    // so comparing a mark with itself would always report a smudge.
    const seen = new Set<string>();
    const strokes = [...chalk.querySelectorAll("path")]
      .map((p) => ({ box: p.getBoundingClientRect(), d: p.getAttribute("d") ?? "" }))
      .filter((s) => {
        if (seen.has(s.d)) return false;
        seen.add(s.d);
        return true;
      });
    if (strokes.length === 0) return ["no chalk was drawn at all"];
    const hit: string[] = [];
    for (let i = 0; i < strokes.length; i += 1) {
      for (let j = i + 1; j < strokes.length; j += 1) {
        const a = strokes[i]!.box;
        const b = strokes[j]!.box;
        // A sliver of overlap where two long sweeps cross is a hand drawn
        // board. A drawing sitting inside a sweep is a smudge. Measure area.
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w <= 0 || h <= 0) continue;
        const smaller = Math.min(a.width * a.height, b.width * b.height);
        if (smaller > 0 && (w * h) / smaller > 0.45) {
          hit.push(`${strokes[i]!.d.slice(0, 20)} over ${strokes[j]!.d.slice(0, 20)}`);
        }
      }
    }
    return hit;
  });
}

for (const size of widths) {
  test(`no chalk is drawn on top of other chalk on ${size.name}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("/");
    await page.fill("#hero-editor", "<h1>Learn it by doing it.</h1>");
    await expect(page.getByRole("heading", { name: /you fixed it/i })).toBeVisible();
    await page.waitForTimeout(400);

    expect(await smudges(page), "these marks were drawn over each other").toEqual([]);
  });

  test(`no chalk crosses a word or a button on ${size.name}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("/");
    await page.fill("#hero-editor", "<h1>Learn it by doing it.</h1>");
    await expect(page.getByRole("heading", { name: /you fixed it/i })).toBeVisible();
    await page.waitForTimeout(400);

    expect(await crossings(page), "chalk was drawn over these").toEqual([]);
  });
}

test("the chalk is drawn again when the window changes shape", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto("/");
  await page.fill("#hero-editor", "<h1>Learn it by doing it.</h1>");
  await expect(page.getByRole("heading", { name: /you fixed it/i })).toBeVisible();

  // Every word moves at this point. Chalk left where it was would be lying
  // across the new layout.
  await page.setViewportSize({ width: 420, height: 900 });
  await page.waitForTimeout(500);
  expect(await crossings(page), "chalk was left over these after a resize").toEqual([]);
});
