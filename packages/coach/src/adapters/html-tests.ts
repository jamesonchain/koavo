import type { TestOutcome } from "./code.js";

/**
 * The real tests behind the web page lesson. Each one reads the page the
 * learner actually built, not the text they typed, so any correct way of
 * writing it passes. Tests live in code rather than in the lesson JSON
 * because a test is a program, and a program does not belong in content.
 *
 * These run against a parsed document, so they work both in the browser
 * against the preview frame and in Node against a parsed string.
 */

export interface PageUnderTest {
  /** The rendered document the learner's HTML produced. */
  readonly doc: Document;
  /** The raw source, for the few checks that are about the source itself. */
  readonly source: string;
}

export type CheckTest = (page: PageUnderTest) => boolean;

function text(element: Element | null): string {
  return (element?.textContent ?? "").trim();
}

function styleText(page: PageUnderTest): string {
  return [...page.doc.querySelectorAll("style")].map((s) => s.textContent ?? "").join("\n");
}

/** Does the CSS set this property anywhere, on any selector? */
function setsProperty(page: PageUnderTest, property: RegExp): boolean {
  return property.test(styleText(page));
}

const tests: Readonly<Record<string, Readonly<Record<string, CheckTest>>>> = {
  heading: {
    "h1-exists": (p) => p.doc.querySelector("h1") !== null,
    "h1-has-text": (p) => text(p.doc.querySelector("h1")).length > 0,
  },
  paragraph: {
    "p-exists": (p) => p.doc.querySelector("p") !== null,
    "p-has-text": (p) => text(p.doc.querySelector("p")).split(/\s+/).filter(Boolean).length >= 3,
    "p-after-h1": (p) => {
      const h1 = p.doc.querySelector("h1");
      const paragraph = p.doc.querySelector("p");
      if (!h1 || !paragraph) return false;
      // Inside the heading does not count as after it.
      if (h1.contains(paragraph)) return false;
      // The literal value of DOCUMENT_POSITION_FOLLOWING. The `Node` global
      // does not exist outside a browser, and these tests also run in Node.
      const following = 4;
      return (h1.compareDocumentPosition(paragraph) & following) !== 0;
    },
  },
  list: {
    "ul-exists": (p) => p.doc.querySelector("ul") !== null,
    "three-items": (p) => (p.doc.querySelector("ul")?.querySelectorAll("li").length ?? 0) >= 3,
    "items-have-text": (p) => {
      const items = [...(p.doc.querySelector("ul")?.querySelectorAll("li") ?? [])];
      return items.length > 0 && items.every((li) => text(li).length > 0);
    },
  },
  image: {
    "img-exists": (p) => p.doc.querySelector("img") !== null,
    "img-has-src": (p) => (p.doc.querySelector("img")?.getAttribute("src") ?? "").trim().length > 0,
    "img-has-alt": (p) => (p.doc.querySelector("img")?.getAttribute("alt") ?? "").trim().length >= 3,
  },
  link: {
    "a-exists": (p) => p.doc.querySelector("a") !== null,
    "a-has-href": (p) => {
      const href = (p.doc.querySelector("a")?.getAttribute("href") ?? "").trim();
      return href.length > 0 && href !== "#";
    },
    "a-has-text": (p) => text(p.doc.querySelector("a")).length > 0,
  },
  "colour-and-font": {
    "style-exists": (p) => styleText(p).trim().length > 0,
    // Any way of colouring the page counts, on body or on a wrapper.
    "body-styled": (p) => setsProperty(p, /\b(background(-color)?|color)\s*:/i),
    "font-set": (p) => setsProperty(p, /font-family\s*:/i),
  },
  card: {
    "div-exists": (p) => [...p.doc.querySelectorAll("div")].some((d) => d.children.length > 0 || text(d).length > 0),
    "card-styled": (p) => setsProperty(p, /\bpadding(-\w+)?\s*:/i),
    rounded: (p) => setsProperty(p, /border-radius\s*:/i),
  },
  "fits-a-phone": {
    "viewport-meta": (p) => {
      const meta = p.doc.querySelector('meta[name="viewport"]');
      return (meta?.getAttribute("content") ?? "").includes("width=device-width");
    },
    "max-width": (p) => setsProperty(p, /max-width\s*:/i),
  },
};

export function testsForStep(stepId: string): Readonly<Record<string, CheckTest>> {
  return tests[stepId] ?? {};
}

/** Runs every test for a step and returns the raw results. The engine decides what they mean. */
export function runHtmlTests(stepId: string, page: PageUnderTest): TestOutcome[] {
  return Object.entries(testsForStep(stepId)).map(([checkId, test]) => {
    try {
      return { checkId, passed: test(page) };
    } catch (error) {
      // A test that throws is a test that did not pass. It never passes by accident.
      return { checkId, passed: false, detail: error instanceof Error ? error.message : "the test could not run" };
    }
  });
}

/** Every step id the tests cover, so a lesson with a step we forgot fails loudly. */
export const testedStepIds: readonly string[] = Object.keys(tests);
