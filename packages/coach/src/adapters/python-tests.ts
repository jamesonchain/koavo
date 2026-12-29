import type { TestOutcome } from "./code.js";

/**
 * The real tests behind the Python lesson.
 *
 * These read what the program printed, because that is what the learner was
 * asked to produce, and printed output does not care how they got there: a for
 * loop and a while loop that both count to five both pass. Two steps also look
 * at the source, and only where the thing being taught is the shape of the code
 * rather than its output, such as writing a function at all.
 */

export interface PythonResult {
  /** Everything the program printed, newlines kept. */
  readonly stdout: string;
  /** The code the learner ran. */
  readonly source: string;
  /** Set when Python itself raised, such as a syntax error. */
  readonly error?: string | undefined;
}

export type PythonTest = (result: PythonResult) => boolean;

function lines(result: PythonResult): string[] {
  return result.stdout.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

/** Every whole number printed, in the order they appeared. */
function numbers(result: PythonResult): number[] {
  return (result.stdout.match(/-?\d+/g) ?? []).map(Number);
}

/** The source with comments and strings blanked, so a comment cannot fake a keyword. */
export function pythonStructure(source: string): string {
  return source
    .replace(/#[^\n]*/g, "")
    .replace(/"""[\s\S]*?"""/g, '""')
    .replace(/'''[\s\S]*?'''/g, "''")
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\\n]|\\.)*'/g, "''");
}

function keyword(source: string, word: string): boolean {
  return new RegExp(`(^|\\n)\\s*${word}\\b`).test(pythonStructure(source));
}

const tests: Readonly<Record<string, Readonly<Record<string, PythonTest>>>> = {
  print: {
    "printed-something": (r) => lines(r).length >= 1,
    // Words, not a bare number, because the step asks for a greeting. Any
    // script counts: a learner greeting Python in Hindi has greeted it.
    "printed-words": (r) => /\p{L}{2,}/u.test(r.stdout),
  },
  variables: {
    "two-variables": (r) => (pythonStructure(r.source).match(/(^|\n)\s*[a-z_][a-z0-9_]*\s*=/gi) ?? []).length >= 2,
    "printed-a-number": (r) => numbers(r).length >= 1,
    // One sentence holding both, rather than two bare prints.
    "one-line-with-both": (r) => lines(r).some((line) => /\p{L}{2,}/u.test(line) && /\d/.test(line)),
  },
  if: {
    "has-an-if": (r) => keyword(r.source, "if"),
    "has-an-else": (r) => keyword(r.source, "else") || keyword(r.source, "elif"),
    "printed-one-answer": (r) => lines(r).length >= 1,
  },
  "for-loop": {
    "five-lines": (r) => lines(r).length === 5,
    "counted-one-to-five": (r) => {
      const printed = numbers(r);
      return printed.length === 5 && printed.every((value, index) => value === index + 1);
    },
  },
  list: {
    "has-a-list": (r) => /\[[^\]]*,[^\]]*\]/.test(pythonStructure(r.source)),
    "printed-three-things": (r) => lines(r).length >= 3,
  },
  function: {
    "defines-a-function": (r) => keyword(r.source, "def"),
    // Defined and actually called, which is the half people forget.
    "calls-it": (r) => {
      const structure = pythonStructure(r.source);
      const name = /(^|\n)\s*def\s+([a-z_][a-z0-9_]*)/i.exec(structure)?.[2];
      if (name === undefined) return false;
      const calls = structure.match(new RegExp(`\\b${name}\\s*\\(`, "g")) ?? [];
      return calls.length >= 2;
    },
    "printed-a-result": (r) => lines(r).length >= 1,
  },
};

export function pythonTestsForStep(stepId: string): Readonly<Record<string, PythonTest>> {
  return tests[stepId] ?? {};
}

export function runPythonTests(stepId: string, result: PythonResult): TestOutcome[] {
  return Object.entries(pythonTestsForStep(stepId)).map(([checkId, test]) => {
    // Code that raised printed nothing we can trust, so nothing passes.
    if (result.error !== undefined && result.error !== "") {
      return { checkId, passed: false, detail: result.error };
    }
    try {
      return { checkId, passed: test(result) };
    } catch (error) {
      return { checkId, passed: false, detail: error instanceof Error ? error.message : "the test could not run" };
    }
  });
}

export const pythonTestedStepIds: readonly string[] = Object.keys(tests);
