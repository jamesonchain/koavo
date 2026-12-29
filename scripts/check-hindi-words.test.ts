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

const lessons = ["first-web-page", "paper-boat", "sql-basics", "python-basics"] as const;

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

test("printing is प्रिंट, never छपना", () => {
  for (const lesson of lessons) {
    for (const [key, text] of linesOf(lesson)) {
      // छप and छिप differ by one vowel. Heard aloud, "it is being printed"
      // becomes "it is being hidden", which is the opposite advice.
      assert.ok(
        !/छप/u.test(text),
        `${lesson} ${key} uses छप, which a listener can hear as छिप, hidden: ${text}`,
      );
    }
  }
});

test("counting is गिनना, never गिनाना", () => {
  for (const lesson of lessons) {
    for (const [key, text] of linesOf(lesson)) {
      // गिनाने came back from the round trip as "singing": गाने.
      assert.ok(
        !/गिनान|गिनाने/u.test(text),
        `${lesson} ${key} uses गिनाने, which is heard as गाने, singing: ${text}`,
      );
    }
  }
});

test("a column called name is नेम कॉलम, so it is not heard as नियम", () => {
  for (const lesson of lessons) {
    for (const [key, text] of linesOf(lesson)) {
      // नेम on its own came back as नियम, a rule. Saying नेम कॉलम fixes it,
      // and so does a spoken query, where the next word is SQL or Python.
      // नेम्स, the plural, is a variable name and carries no such confusion,
      // so the word has to end before the rule looks at what follows it.
      const bareName = /(^|[\s,])नेम(?![\p{L}\p{M}])(?!\s(कॉलम|बराबर|ब्रैकेट|कॉमा|इन|फ्रॉम|डॉट))/u;
      assert.ok(
        !bareName.test(text) || /नेम कॉलम/u.test(text),
        `${lesson} ${key} says नेम where a listener hears नियम, a rule: ${text}`,
      );
    }
  }
});

test("desc is spelled out, because डेस्क is also a desk", () => {
  for (const lesson of lessons) {
    for (const [key, text] of linesOf(lesson)) {
      assert.ok(
        !/डेस्क/u.test(text) || /डी ई एस सी/u.test(text),
        `${lesson} ${key} says डेस्क without spelling desc out, so it is heard as a desk: ${text}`,
      );
    }
  }
});
