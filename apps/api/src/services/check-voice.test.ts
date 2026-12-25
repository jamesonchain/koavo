import { strict as assert } from "node:assert";
import { test } from "node:test";

process.env["SARVAM_MODE"] = "replay";
const { checkSpokenStep } = await import("./check-voice.js");
const { UnknownStepError } = await import("./check.js");

const lessonId = "tell-me-about-yourself";

test("too little speech costs nothing and is never judged", async () => {
  const result = await checkSpokenStep({
    lessonId,
    stepId: "opening",
    transcript: "I am Asha.",
    viewCount: 1,
  });
  assert.equal(result.tooShort, true);
  assert.equal(result.rupees, 0);
  assert.equal(result.evidence.usable, 0);
  // Nothing was asked, so there is nothing to pass on.
  assert.deepEqual(result.evidence.checks, {});
  assert.equal(result.evidence.mistakeId, undefined);
});

test("a lesson that is not spoken is refused", async () => {
  await assert.rejects(
    () => checkSpokenStep({ lessonId: "first-web-page", stepId: "heading", transcript: "x".repeat(200), viewCount: 1 }),
    UnknownStepError,
  );
});

test("a step that does not exist is refused", async () => {
  await assert.rejects(
    () => checkSpokenStep({ lessonId, stepId: "not-a-step", transcript: "x ".repeat(40), viewCount: 1 }),
    UnknownStepError,
  );
});
