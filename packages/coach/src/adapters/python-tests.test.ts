import { strict as assert } from "node:assert";
import { test, before } from "node:test";
import { runPythonTests, type PythonResult } from "./python-tests.js";
import { pythonMistakeRules } from "./python-mistakes.js";
import { findCodeMistake, readCodeRun } from "./code.js";
import { decide } from "../decide.js";
import type { LessonStep } from "../types.js";
import lessonJson from "../../../../content/lessons/python-basics.json" with { type: "json" };

/**
 * Real Python, through the same Pyodide the browser runs.
 *
 * Nothing here is a fixture of what I imagine Python prints. Each sample is
 * executed and the real output is handed to the real checks, so a check that
 * disagrees with Python fails here rather than in front of a learner.
 */

interface StepJson {
  readonly id: string;
  readonly checks: readonly { readonly id: string; readonly statement: string }[];
  readonly mistakes: readonly { readonly id: string; readonly spokenFix: string }[];
}

const lesson = lessonJson as unknown as { readonly steps: readonly StepJson[] };

type Pyodide = {
  setStdout: (options: { batched: (text: string) => void }) => void;
  runPython: (code: string) => void;
};

let pyodide: Pyodide | undefined;

before(async () => {
  const { loadPyodide } = (await import("pyodide")) as unknown as {
    loadPyodide: () => Promise<Pyodide>;
  };
  pyodide = await loadPyodide();
}, { timeout: 120_000 });

function run(source: string): PythonResult {
  if (pyodide === undefined) throw new Error("Python did not start");
  let out = "";
  pyodide.setStdout({ batched: (text) => (out += `${text}\n`) });
  try {
    pyodide.runPython(source);
    return { stdout: out, source };
  } catch (error) {
    return { stdout: out, source, error: error instanceof Error ? error.message : "Python refused this" };
  }
}

const rightAnswers: Readonly<Record<string, readonly [string, string]>> = {
  print: ['print("Hello Koavo")', "print('namaste')"],
  variables: [
    'name = "Asha"\nage = 21\nprint(f"I am {name} and I am {age}")',
    'who = "Ravi"\nyears = 30\nprint("I am " + who + " and I am " + str(years))',
  ],
  if: [
    "age = 21\nif age >= 18:\n    print('old enough')\nelse:\n    print('too young')",
    "age = 12\nif age >= 18:\n    print('old enough')\nelif age > 0:\n    print('too young')",
  ],
  "for-loop": [
    "for n in range(1, 6):\n    print(n)",
    "n = 1\nwhile n <= 5:\n    print(n)\n    n = n + 1",
  ],
  list: [
    'things = ["sql", "python", "css"]\nfor thing in things:\n    print(thing)',
    'wants = ["one", "two", "three"]\nfor i in range(len(wants)):\n    print(wants[i])',
  ],
  function: [
    'def greet(name):\n    print(f"Hello {name}")\n\ngreet("Asha")',
    "def add(a, b):\n    return a + b\n\nprint(add(2, 3))",
  ],
};

const wrongAnswers: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  print: {
    "no-print": '"Hello Koavo"',
    "print-without-brackets": 'print "Hello Koavo"',
    "no-quotes": "print(Hello)",
  },
  variables: {
    "only-one-variable": 'name = "Asha"\nprint(name)',
    "joined-text-and-number": 'name = "Asha"\nage = 21\nprint("I am " + age)',
    "quoted-the-variable": 'name = "Asha"\nage = 21\nprint("I am name and I am age")',
  },
  if: {
    "no-if": "age = 21\nprint('old enough')",
    "missing-colon": "age = 21\nif age >= 18\n    print('old enough')",
    "single-equals": "age = 21\nif age = 18:\n    print('exactly eighteen')",
    "nothing-indented": "age = 21\nif age >= 18:\nprint('old enough')",
  },
  "for-loop": {
    "no-loop": "print(1)\nprint(2)\nprint(3)\nprint(4)\nprint(5)",
    "missing-colon": "for n in range(1, 6)\n    print(n)",
    "off-by-one": "for n in range(5):\n    print(n)",
    "nothing-indented": "for n in range(1, 6):\nprint(n)",
  },
  list: {
    "no-list": 'print("sql")\nprint("python")\nprint("css")',
    "no-commas": 'things = ["sql" "python"]\nfor thing in things:\n    print(thing)',
    "printed-the-whole-list": 'things = ["sql", "python", "css"]\nprint(things)',
  },
  function: {
    "no-def": 'print("Hello Asha")',
    "missing-colon": 'def greet(name)\n    print(name)\n\ngreet("Asha")',
    "never-called": 'def greet(name):\n    print(f"Hello {name}")',
    "nothing-indented": 'def greet(name):\nprint(name)\n\ngreet("Asha")',
  },
};

for (const step of lesson.steps) {
  const answers = rightAnswers[step.id];

  test(`${step.id}: a correct answer passes every check`, () => {
    assert.ok(answers, `no sample answer written for ${step.id}`);
    const outcomes = runPythonTests(step.id, run(answers[0]));
    const failed = outcomes.filter((o) => !o.passed).map((o) => o.checkId);
    assert.deepEqual(failed, [], `${step.id} failed on: ${failed.join(", ")}`);
  });

  test(`${step.id}: a differently written correct answer also passes`, () => {
    assert.ok(answers);
    const outcomes = runPythonTests(step.id, run(answers[1]));
    const failed = outcomes.filter((o) => !o.passed).map((o) => o.checkId);
    assert.deepEqual(failed, [], `${step.id} failed on: ${failed.join(", ")}`);
  });

  test(`${step.id}: a correct answer is never called a mistake`, () => {
    assert.ok(answers);
    for (const answer of answers) {
      assert.equal(findCodeMistake(answer, pythonMistakeRules(step.id)), undefined, `wrongly flagged: ${answer}`);
    }
  });

  test(`${step.id}: every mistake the lesson promises a fix for is caught and named`, () => {
    const rules = pythonMistakeRules(step.id);
    assert.equal(rules.length, step.mistakes.length, `${step.id} has a mistake with no rule or a rule with no mistake`);

    const engineStep: LessonStep = {
      id: step.id,
      say: "x",
      checks: step.checks.map((check) => ({ id: check.id, statement: check.statement })),
      mistakes: step.mistakes.map((m) => ({ id: m.id, looksLike: "x", spokenFix: m.spokenFix })),
      viewHint: "",
      minSeconds: 0,
      hints: { think: "x", whereToLook: "x", theFix: "x", example: "x" },
    };

    for (const mistake of step.mistakes) {
      const source = wrongAnswers[step.id]?.[mistake.id];
      assert.ok(source !== undefined, `no wrong answer written for ${step.id}/${mistake.id}`);
      assert.equal(findCodeMistake(source, rules), mistake.id, `${step.id}/${mistake.id} not recognised from: ${source}`);

      const result = run(source);
      const evidence = readCodeRun(engineStep, { ran: true, outcomes: runPythonTests(step.id, result), source }, rules);
      const verdict = decide({ step: engineStep, evidence, secondsOnStep: 30, seenMistakes: [] });
      assert.equal(verdict.kind, "correct", `${step.id}/${mistake.id} was not corrected`);
      if (verdict.kind === "correct") assert.equal(verdict.mistakeId, mistake.id);
    }
  });
}

test("code that raises passes nothing", () => {
  const outcomes = runPythonTests("print", run("print(1/0)"));
  assert.equal(outcomes.every((o) => !o.passed), true);
});

test("a keyword inside a comment or a string is not a keyword", () => {
  // Otherwise "print('use a for loop')" would pass the loop step.
  assert.equal(findCodeMistake("# for n in range(1, 6)\nprint('hi')", pythonMistakeRules("for-loop")), "no-loop");
  assert.equal(findCodeMistake("print('write a for loop')", pythonMistakeRules("for-loop")), "no-loop");
});
