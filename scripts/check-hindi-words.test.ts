/**
 * Guards the hand written Hindi against words that mean the wrong thing when
 * they are spoken aloud. Each one here was found by translating the Hindi back
 * to English and then reading the Hindi itself to confirm it was really wrong.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const lessons = ["first-web-page", "paper-boat"] as const;

function linesOf(lesson: string): ReadonlyArray<readonly [string, string]> {
  const raw: unknown = JSON.parse(
    readFileSync(join(repoRoot, "content", "text", `${lesson}.hi.json`), "utf8"),
  );
  const lines = (raw as { readonly lines: Record<string, string> }).lines;
  return Object.entries(lines);
}

test("no line calls a quote mark a coat", () => {
  for (const lesson of lessons) {
    for (const [key, text] of linesOf(lesson)) {
      // कोट on its own is the garment. कोटेशन मार्क is the punctuation.
      assert.ok(
        !/(^|[\s,।])कोट([\s,।]|$)/u.test(text),
        `${lesson} ${key} says कोट, which a listener hears as a coat: ${text}`,
      );
    }
  }
});

test("flat on the table is सपाट, never सीधा", () => {
  for (const lesson of lessons) {
    for (const [key, text] of linesOf(lesson)) {
      // सीधा also means upright, so it cannot carry "lay it flat".
      assert.ok(
        !/(मेज़ पर सीधा|नीचे सीधा|सीधा खोल|दबाकर सीधा)/u.test(text),
        `${lesson} ${key} uses सीधा for flat, which also means upright: ${text}`,
      );
    }
  }
});
