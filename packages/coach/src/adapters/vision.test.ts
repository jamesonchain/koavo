import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildVisionRequest, readVisionAnswers } from "./vision.js";
import { checkQuestionId } from "./question-ids.js";
import type { LessonStep } from "../types.js";

const step: LessonStep = {
  id: "corners",
  say: "Bring both top corners down to the centre line.",
  referenceImage: "ref.jpg",
  checks: [
    { id: "both", statement: "Are both top corners folded down?" },
    { id: "meet", statement: "Do the two corners meet at the centre line?" },
  ],
  mistakes: [
    { id: "one-corner", looksLike: "Only one corner is folded down.", spokenFix: "Fold the other corner too." },
    { id: "overlap", looksLike: "The corners overlap past the centre line.", spokenFix: "Pull them back so they just touch." },
  ],
  viewHint: "Lay it flat, facing the camera.",
  minSeconds: 5,
  hints: { think: "", whereToLook: "", theFix: "", example: "" },
};

test("asks whether the view is usable, one question per check, and one over the mistakes", () => {
  const request = buildVisionRequest(step, "camera");
  assert.equal(request.questions["usable"]?.type, "noul");
  assert.equal(request.questions[checkQuestionId("both")]?.instructions, "Are both top corners folded down?");
  assert.equal(request.questions[checkQuestionId("meet")]?.type, "noul");
  assert.equal(Object.keys(request.questions).length, 4);
});

test("the mistake choice always offers none and other, so Clef is never forced to invent one", () => {
  const request = buildVisionRequest(step, "camera");
  const criteria = request.questions["mistake"]?.criteria ?? {};
  assert.ok("none" in criteria);
  assert.ok("other" in criteria);
  assert.ok("one-corner" in criteria);
  assert.ok("overlap" in criteria);
});

test("the state tells Clef to judge the first image only", () => {
  const request = buildVisionRequest(step, "camera");
  assert.ok(request.state.includes("Judge only the first image"));
  assert.ok(request.state.includes("second image"));
});

test("a step with no checks is refused, because it could never be confirmed", () => {
  assert.throws(() => buildVisionRequest({ ...step, checks: [] }, "camera"), /no checks/);
});

test("more than four checks is refused, because it reads poorly out loud", () => {
  const many = Array.from({ length: 5 }, (_, i) => ({ id: `c${i}`, statement: "Is it right?" }));
  assert.throws(() => buildVisionRequest({ ...step, checks: many }, "camera"), /more than four/);
});

test("reads the answers back into the shape the engine expects", () => {
  const evidence = readVisionAnswers(
    step,
    "camera",
    {
      noul: { usable: 0.91, [checkQuestionId("both")]: 0.88, [checkQuestionId("meet")]: 0.31 },
      choice: { mistake: { choice: "overlap", probabilities: { "one-corner": 0.1, overlap: 0.82, none: 0.05, other: 0.03 } } },
    },
    1,
  );
  assert.equal(evidence.usable, 0.91);
  assert.deepEqual(evidence.checks, { both: 0.88, meet: 0.31 });
  assert.equal(evidence.mistakeId, "overlap");
  assert.equal(evidence.mistakeProbability, 0.82);
  assert.equal(evidence.stepId, "corners");
});

test("a missing usable answer counts as no view at all, never as a good one", () => {
  const evidence = readVisionAnswers(step, "camera", { noul: {}, choice: {} }, 1);
  assert.equal(evidence.usable, 0);
});

test("a check Clef did not answer is left out, so the engine treats it as unconfirmed", () => {
  const evidence = readVisionAnswers(
    step,
    "camera",
    { noul: { usable: 0.9, [checkQuestionId("both")]: 0.95 }, choice: {} },
    1,
  );
  assert.deepEqual(Object.keys(evidence.checks), ["both"]);
});

test("the screen wording asks about readable text, not about hands", () => {
  const request = buildVisionRequest(step, "screen");
  assert.ok(request.questions["usable"]?.instructions.includes("text sharp enough to read"));
});
