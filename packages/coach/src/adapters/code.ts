import type { Evidence, LessonStep } from "../types.js";

/**
 * The code adapter. Tests run in a locked down frame in the browser and hand
 * back raw pass or fail per check. Nothing here is an opinion and no model is
 * asked: a check either passed its test or it did not.
 */

export interface TestOutcome {
  readonly checkId: string;
  readonly passed: boolean;
  /** What the test saw, shown in the panel but never spoken. */
  readonly detail?: string | undefined;
}

export interface CodeRun {
  /** False when the code could not run at all, such as a time limit. */
  readonly ran: boolean;
  readonly outcomes: readonly TestOutcome[];
  /** The user's source, read by the mistake rules below. */
  readonly source: string;
  readonly error?: string | undefined;
}

/**
 * A rule that recognises one common mistake by looking at the source.
 * These are exact string rules, not guesses, and each maps to a mistake id
 * the lesson already wrote a spoken fix for.
 */
export interface MistakeRule {
  readonly mistakeId: string;
  readonly matches: (source: string) => boolean;
}

const htmlComment = /<!--[\s\S]*?-->/g;

function stripComments(source: string): string {
  return source.replace(htmlComment, "");
}

/** Tag names that never carry a closing tag. */
const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

export function unclosedTags(source: string): string[] {
  const clean = stripComments(source);
  const stack: string[] = [];
  const unclosed: string[] = [];
  const tag = /<\s*(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>/g;
  let match: RegExpExecArray | null;
  while ((match = tag.exec(clean)) !== null) {
    const [, closing, rawName, selfClosing] = match;
    const name = (rawName ?? "").toLowerCase();
    if (voidTags.has(name) || selfClosing === "/") continue;
    if (closing === "/") {
      const top = stack.pop();
      if (top !== name && top !== undefined) unclosed.push(top);
    } else {
      stack.push(name);
    }
  }
  return [...unclosed, ...stack.reverse()];
}

/** An attribute whose value opens a quote that never closes, such as alt="a photo. */
export function hasUnclosedAttributeQuote(source: string): boolean {
  const clean = stripComments(source);
  for (const tagText of clean.match(/<[^<>]*>?/g) ?? []) {
    const quotes = (tagText.match(/"/g) ?? []).length;
    if (quotes % 2 === 1) return true;
  }
  return false;
}

/** The web page lesson's rules. Each id matches a mistake written in the lesson. */
export const htmlMistakeRules: readonly MistakeRule[] = [
  { mistakeId: "tag-not-closed", matches: (source) => unclosedTags(source).length > 0 },
  { mistakeId: "missing-quote", matches: hasUnclosedAttributeQuote },
  {
    mistakeId: "link-with-no-address",
    matches: (source) => /<a(?![^>]*\bhref\s*=\s*["'][^"']+["'])[^>]*>/i.test(source),
  },
  {
    mistakeId: "image-with-no-alt",
    matches: (source) => /<img(?![^>]*\balt\s*=)[^>]*>/i.test(source),
  },
];

export function findCodeMistake(source: string, rules: readonly MistakeRule[]): string | undefined {
  return rules.find((rule) => rule.matches(source))?.mistakeId;
}

export function readCodeRun(step: LessonStep, run: CodeRun, rules: readonly MistakeRule[] = htmlMistakeRules): Evidence {
  const checks: Record<string, number> = {};
  if (run.ran) {
    for (const outcome of run.outcomes) {
      // A test is exact, so the probability is 1 or 0. Nothing in between.
      checks[outcome.checkId] = outcome.passed ? 1 : 0;
    }
  }

  const failed = run.ran && run.outcomes.some((o) => !o.passed);
  const inSource = run.ran ? findCodeMistake(run.source, rules) : undefined;

  /*
   * A browser repairs broken HTML before anybody can test it. Type
   * <h1>James<h1> and the parser quietly closes the first heading and makes
   * the second one a child, so every test about the heading passes and the
   * learner is told they got it right while the page still holds the bug.
   *
   * So the source is read whether or not the tests failed, and a mistake this
   * step actually wrote a fix for overrules them. The tests say what the page
   * ended up as; the rules say what was typed. When they disagree about
   * something the lesson teaches, what was typed wins, because that is the
   * thing being learnt.
   *
   * Only mistakes this step lists count. An unclosed tag further down the file
   * belongs to a step that has not been reached yet and must not fail this one.
   */
  const taught = inSource !== undefined && step.mistakes.some((mistake) => mistake.id === inSource);
  const mistakeId = taught ? inSource : failed ? inSource : undefined;

  if (taught) {
    // Nothing on this step passed, whatever the repaired page tested as.
    for (const check of step.checks) checks[check.id] = 0;
    for (const outcome of run.outcomes) checks[outcome.checkId] = 0;
  }

  return {
    source: "code",
    // Code is either running or it is not. There is no blurry photo here.
    usable: run.ran ? 1 : 0,
    checks,
    mistakeId,
    // A matched rule is certain, because it read the source rather than guessed.
    mistakeProbability: mistakeId === undefined ? undefined : 1,
    stepId: step.id,
    viewCount: 1,
  };
}
