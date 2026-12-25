import { strict as assert } from "node:assert";
import { test } from "node:test";
import { decide, mergeViews } from "./decide.js";
import type { Evidence, LessonStep } from "./types.js";

const step: LessonStep = {
  id: "fold-in-half",
  say: "Fold the sheet in half, short edge to short edge.",
  checks: [
    { id: "folded", statement: "Is the sheet folded into two equal halves?" },
    { id: "crease", statement: "Is the crease pressed flat?" },
  ],
  mistakes: [
    { id: "long-edge", looksLike: "Folded along the long edge instead.", spokenFix: "Turn it and fold the short edges together." },
    { id: "not-pressed", looksLike: "The fold is loose and not pressed.", spokenFix: "Run your thumb along the fold." },
  ],
  viewHint: "Hold the paper flat, facing the camera.",
  minSeconds: 4,
  hints: { think: "", whereToLook: "", theFix: "", example: "" },
};

function evidence(partial: Partial<Evidence> = {}): Evidence {
  return {
    source: "camera",
    usable: 0.9,
    checks: { folded: 0.95, crease: 0.92 },
    stepId: step.id,
    viewCount: 1,
    ...partial,
  };
}

test("passes when every check is above the pass line and the time is real", () => {
  const verdict = decide({ step, evidence: evidence(), secondsOnStep: 9, seenMistakes: [] });
  assert.equal(verdict.kind, "pass");
});

test("a poor view is never judged, even when the checks look perfect", () => {
  const verdict = decide({ step, evidence: evidence({ usable: 0.3 }), secondsOnStep: 9, seenMistakes: [] });
  assert.deepEqual(verdict, { kind: "ask_better_view", reason: "unusable" });
});

test("a fast code pass is believed, because a test is exact", () => {
  const verdict = decide({
    step,
    evidence: { ...evidence({ source: "code", usable: 1, checks: { folded: 1, crease: 1 } }) },
    secondsOnStep: 0.4,
    seenMistakes: [],
  });
  assert.equal(verdict.kind, "pass");
});

test("a pass that arrives too early is not believed", () => {
  const verdict = decide({ step, evidence: evidence(), secondsOnStep: 1, seenMistakes: [] });
  assert.deepEqual(verdict, { kind: "too_soon", secondsShort: 3 });
});

test("names the mistake when a check clearly fails and the mistake is sure", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.1, crease: 0.9 }, mistakeId: "long-edge", mistakeProbability: 0.88 }),
    secondsOnStep: 9,
    seenMistakes: [],
  });
  assert.deepEqual(verdict, { kind: "correct", mistakeId: "long-edge", repeated: false });
});

test("marks a mistake as repeated the second time it happens", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.1, crease: 0.9 }, mistakeId: "long-edge", mistakeProbability: 0.88 }),
    secondsOnStep: 9,
    seenMistakes: ["long-edge"],
  });
  assert.deepEqual(verdict, { kind: "correct", mistakeId: "long-edge", repeated: true });
});

test("asks for another view when the checks sit between pass and fail", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.62, crease: 0.55 } }),
    secondsOnStep: 9,
    seenMistakes: [],
  });
  assert.deepEqual(verdict, { kind: "ask_better_view", reason: "unsure" });
});

test("says it cannot tell rather than guess, after two views", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.62, crease: 0.55 }, viewCount: 2 }),
    secondsOnStep: 9,
    seenMistakes: [],
  });
  assert.deepEqual(verdict, { kind: "cannot_tell" });
});

test("a failing check with no named mistake never passes the step", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.05, crease: 0.9 }, mistakeId: "other", mistakeProbability: 0.9 }),
    secondsOnStep: 9,
    seenMistakes: [],
  });
  assert.notEqual(verdict.kind, "pass");
});

test("a mistake id the step does not know is ignored", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.05, crease: 0.9 }, mistakeId: "invented", mistakeProbability: 0.99 }),
    secondsOnStep: 9,
    seenMistakes: [],
  });
  assert.notEqual(verdict.kind, "correct");
});

test("a missing check answer is treated as unconfirmed, not as a pass", () => {
  const verdict = decide({
    step,
    evidence: evidence({ checks: { folded: 0.99 } }),
    secondsOnStep: 9,
    seenMistakes: [],
  });
  assert.deepEqual(verdict, { kind: "ask_better_view", reason: "unsure" });
});

test("two views keep the better reading of each check", () => {
  const merged = mergeViews(
    evidence({ checks: { folded: 0.4, crease: 0.9 }, usable: 0.5 }),
    evidence({ checks: { folded: 0.93, crease: 0.7 }, usable: 0.8, viewCount: 2 }),
  );
  assert.equal(merged.checks["folded"], 0.93);
  assert.equal(merged.checks["crease"], 0.9);
  assert.equal(merged.usable, 0.8);
  assert.equal(merged.viewCount, 2);
});
