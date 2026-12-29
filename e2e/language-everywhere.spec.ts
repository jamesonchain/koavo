import { expect, test } from "@playwright/test";

/**
 * Changing the language used to change one component: each one held its own
 * copy of the choice, so the header went Hindi and the page stayed English.
 * These walk every page, switch and switch back, at laptop and phone sizes.
 */

const pages = [
  { path: "/", en: "Skills", hi: "कौशल" },
  { path: "/skills", en: "Pick one and start doing it.", hi: "एक चुनिए और करना शुरू कीजिए।" },
  { path: "/skills/first-web-page", en: "What you will be able to do", hi: "आप क्या कर पाएँगे" },
  { path: "/work", en: "Best at code, terminals and design tools.", hi: "कोड, टर्मिनल और डिज़ाइन टूल में सबसे अच्छा।" },
  { path: "/results", en: "Does it give right answers?", hi: "क्या यह सही जवाब देता है?" },
  { path: "/how-it-works", en: "In plain words", hi: "सीधी बात में" },
  { path: "/today", en: "One thing to do. Nothing else.", hi: "बस एक काम। और कुछ नहीं।" },
  { path: "/progress", en: "Nothing here yet", hi: "अभी यहाँ कुछ नहीं है" },
  { path: "/learn-anything", en: "What do you want to learn?", hi: "आप क्या सीखना चाहते हैं?" },
];

const sizes = [
  { name: "laptop", width: 1280, height: 860 },
  { name: "phone", width: 360, height: 740 },
];

for (const size of sizes) {
  for (const page_ of pages) {
    test(`${page_.path} switches to Hindi and back on ${size.name}`, async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.goto(page_.path);

      await expect(page.getByText(page_.en).first()).toBeVisible();

      await page.selectOption("#site-language", "hi");
      await expect(page.getByText(page_.hi).first()).toBeVisible();
      // No reload: the English it replaced is gone from the same page.
      await expect(page.getByText(page_.en).first()).toBeHidden();

      await page.selectOption("#site-language", "en");
      await expect(page.getByText(page_.en).first()).toBeVisible();
    });
  }
}

test("the picker is in the header of every page", async ({ page }) => {
  for (const page_ of pages) {
    await page.goto(page_.path);
    await expect(page.locator("header #site-language")).toBeVisible();
  }
});

test("one choice changes the whole page at once, not just the header", async ({ page }) => {
  await page.goto("/skills");
  await page.selectOption("#site-language", "hi");

  // Header, body and footer, all three in the one language.
  await expect(page.locator("header").getByText("कौशल").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "डॉटेड कार्ड क्या हैं" })).toBeVisible();
  await expect(page.locator("footer").getByText("यह कैसे काम करता है")).toBeVisible();
});

test("the choice follows you to the next page", async ({ page }) => {
  await page.goto("/");
  await page.selectOption("#site-language", "hi");
  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "नतीजे", exact: true })).toBeVisible();
});

test("a language we have not written says so, in English", async ({ page }) => {
  await page.goto("/skills");
  await page.selectOption("#site-language", "ta");
  await expect(page.getByTestId("english-instead")).toContainText("not written in Tamil yet");
  // And the page really is English, not half Tamil.
  await expect(page.getByRole("heading", { name: "Skills", exact: true })).toBeVisible();
});

test("another tab changing the language changes this one", async ({ page, context }) => {
  await page.goto("/skills");
  await expect(page.getByRole("heading", { name: "Skills", exact: true })).toBeVisible();

  const other = await context.newPage();
  await other.goto("/");
  await other.selectOption("#site-language", "hi");

  // No reload here: the storage event does it.
  await expect(page.getByRole("heading", { name: "कौशल", exact: true })).toBeVisible();
  await other.close();
});
