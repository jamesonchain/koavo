import type { MistakeRule } from "./code.js";
import { pythonStructure } from "./python-tests.js";

/**
 * The mistakes a learner really makes in each Python step.
 *
 * Read from the source, with comments and string contents blanked first, so a
 * colon inside a message cannot pass for a colon that ends an if.
 */

function structure(source: string): string {
  return pythonStructure(source);
}

function wrote(source: string): boolean {
  return source.trim().length > 0;
}

/** A block opener with no colon on the end of its line, which Python refuses. */
function openerWithoutColon(source: string, word: string): boolean {
  const pattern = new RegExp(`(^|\\n)\\s*${word}\\b[^\\n:]*$`, "m");
  return pattern.test(structure(source));
}

/** A block opened and nothing indented under it. */
function emptyBlock(source: string, word: string): boolean {
  const text = structure(source);
  const match = new RegExp(`(^|\\n)([ \\t]*)${word}\\b[^\\n]*:[ \\t]*\\n([ \\t]*)(\\S|$)`).exec(text);
  if (match === null) return false;
  const opener = match[2] ?? "";
  const next = match[3] ?? "";
  return next.length <= opener.length;
}

const rulesByStep: Readonly<Record<string, readonly MistakeRule[]>> = {
  print: [
    // No print at all. Print written wrongly is the next rule's business, and
    // this one used to swallow it by asking for the bracket as well.
    { mistakeId: "no-print", matches: (s) => wrote(s) && !/\bprint\b/.test(structure(s)) },
    // print "hello" is Python 2 and most tutorials on the internet.
    { mistakeId: "print-without-brackets", matches: (s) => /(^|\n)\s*print\s+["']/.test(s) },
    {
      // print(Hello) looks for a variable called Hello. On the very first step
      // nothing has been named yet, so this is always the missing quotes.
      mistakeId: "no-quotes",
      matches: (s) => /\bprint\s*\(\s*[A-Za-z_][A-Za-z0-9_ ]*\s*\)/.test(structure(s)),
    },
  ],
  variables: [
    {
      mistakeId: "only-one-variable",
      matches: (s) => wrote(s) && (structure(s).match(/(^|\n)\s*[a-z_][a-z0-9_]*\s*=/gi) ?? []).length < 2,
    },
    // "You are " + 20 raises, every time. Python will not add text to a number.
    { mistakeId: "joined-text-and-number", matches: (s) => /["'][^"'\n]*["']\s*\+\s*[a-z_][a-z0-9_]*\s*(\)|$)/im.test(s) && !/\bstr\s*\(/.test(s) && !/\bf["']/.test(s) },
    { mistakeId: "quoted-the-variable", matches: (s) => /\bprint\s*\(\s*["'][^"'\n]*\b(name|age)\b[^"'\n]*["']\s*\)/i.test(s) && !/\bf["']/.test(s) },
  ],
  if: [
    { mistakeId: "no-if", matches: (s) => wrote(s) && !/(^|\n)\s*if\b/.test(structure(s)) },
    { mistakeId: "missing-colon", matches: (s) => openerWithoutColon(s, "if") || openerWithoutColon(s, "else") },
    // = assigns, == compares. The classic, in every language with both.
    { mistakeId: "single-equals", matches: (s) => /(^|\n)\s*if\s+[^\n=]*[^=!<>]=[^=][^\n]*/.test(structure(s)) },
    { mistakeId: "nothing-indented", matches: (s) => emptyBlock(s, "if") },
  ],
  "for-loop": [
    { mistakeId: "no-loop", matches: (s) => wrote(s) && !/(^|\n)\s*(for|while)\b/.test(structure(s)) },
    { mistakeId: "missing-colon", matches: (s) => openerWithoutColon(s, "for") },
    // range(5) gives 0 to 4. Counting to five needs range(1, 6).
    { mistakeId: "off-by-one", matches: (s) => /\brange\s*\(\s*5\s*\)/.test(structure(s)) || /\brange\s*\(\s*1\s*,\s*5\s*\)/.test(structure(s)) },
    { mistakeId: "nothing-indented", matches: (s) => emptyBlock(s, "for") },
  ],
  list: [
    { mistakeId: "no-list", matches: (s) => wrote(s) && !/\[/.test(structure(s)) },
    { mistakeId: "no-commas", matches: (s) => /\[[^\],]*\s+[^\],]*\]/.test(structure(s)) && !/,/.test(structure(s)) },
    { mistakeId: "printed-the-whole-list", matches: (s) => /\bprint\s*\(\s*[a-z_][a-z0-9_]*\s*\)/i.test(structure(s)) && !/(^|\n)\s*for\b/.test(structure(s)) },
  ],
  function: [
    { mistakeId: "no-def", matches: (s) => wrote(s) && !/(^|\n)\s*def\b/.test(structure(s)) },
    { mistakeId: "missing-colon", matches: (s) => openerWithoutColon(s, "def") },
    {
      mistakeId: "never-called",
      matches: (s) => {
        const text = structure(s);
        const name = /(^|\n)\s*def\s+([a-z_][a-z0-9_]*)/i.exec(text)?.[2];
        if (name === undefined) return false;
        return (text.match(new RegExp(`\\b${name}\\s*\\(`, "g")) ?? []).length < 2;
      },
    },
    { mistakeId: "nothing-indented", matches: (s) => emptyBlock(s, "def") },
  ],
};

export function pythonMistakeRules(stepId: string): readonly MistakeRule[] {
  return rulesByStep[stepId] ?? [];
}
