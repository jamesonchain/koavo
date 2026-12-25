import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildVoiceRequest, countWords, fewestWords, readVoiceAnswers } from "./voice.js";
import { checkQuestionId, mistakeQuestionId, noMistakeId, otherMistakeId } from "./question-ids.js";
import type { LessonStep } from "../types.js";

const step: LessonStep = {
  id: "opening",
  say: "Tell me about yourself, in about two minutes.",
  checks: [
    { id: "clear-opening", statement: "Did the learner open by saying who they are and what they do?" },
    { id: "one-example", statement: "Did the learner give one real example of something they have done?" },
  ],
  mistakes: [
    { id: "no-opening", looksLike: "They started in the middle, with no sense of who they are.", spokenFix: "Start with your name and what you do." },
    { id: "no-example", looksLike: "They described themselves but gave no example.", spokenFix: "Add one thing you actually built or did." },
  ],
  hints: {
    think: "What would someone want to know about you in the first ten seconds?",
    whereToLook: "Listen back to your first sentence.",
    theFix: "Open with your name and what you do, then one example.",
    example: "I am Priya, I write SQL for a logistics team. Last quarter I cut a report from nine minutes to twenty seconds.",
  },
  viewHint: "",
  minSeconds: 0,
};

test("every check becomes one yes or no question", () => {
  const request = buildVoiceRequest(step, "I am Asha and I build web pages. Last month I built a booking page for my uncle's shop.");
  assert.equal(request.questions[checkQuestionId("clear-opening")]?.type, "noul");
  assert.equal(request.questions[checkQuestionId("one-example")]?.type, "noul");
  assert.equal(request.questions[mistakeQuestionId]?.type, "choice");
});

test("the choice always offers none and other", () => {
  const request = buildVoiceRequest(step, "a transcript that is long enough to be judged on its own merits");
  const criteria = request.questions[mistakeQuestionId]?.criteria ?? {};
  assert.ok(noMistakeId in criteria);
  assert.ok(otherMistakeId in criteria);
  assert.ok("no-opening" in criteria);
});

test("the model is told not to judge the accent", () => {
  const request = buildVoiceRequest(step, "some words here that go on long enough to count as a real answer");
  assert.match(request.state, /never judge their accent/i);
  assert.match(request.state, /not how they pronounced it/i);
});

test("the transcript is in the state, so the model judges what was said", () => {
  const transcript = "I am Asha and I build web pages for small shops near my college.";
  assert.ok(buildVoiceRequest(step, transcript).state.includes(transcript));
});

test("a step with no checks can never be confirmed, so it is refused", () => {
  assert.throws(() => buildVoiceRequest({ ...step, checks: [] }, "a long enough transcript to judge properly"));
});

test("words are counted without being fooled by spacing", () => {
  assert.equal(countWords("  one   two\nthree\t four "), 4);
  assert.equal(countWords(""), 0);
  assert.equal(countWords("   "), 0);
});

test("too few words means ask again, not judge", () => {
  const answers = {
    noul: { [checkQuestionId("clear-opening")]: 0.1, [checkQuestionId("one-example")]: 0.1 },
    choice: { [mistakeQuestionId]: { choice: "no-opening", probabilities: { "no-opening": 0.9 } } },
  };
  const short = readVoiceAnswers(step, "I am Asha.", answers, 1);
  assert.equal(short.usable, 0);

  const longEnough = Array.from({ length: fewestWords }, () => "word").join(" ");
  assert.equal(readVoiceAnswers(step, longEnough, answers, 1).usable, 1);
});

test("the answers come back in the engine's own shape", () => {
  const transcript = Array.from({ length: 20 }, () => "word").join(" ");
  const evidence = readVoiceAnswers(
    step,
    transcript,
    {
      noul: { [checkQuestionId("clear-opening")]: 0.91, [checkQuestionId("one-example")]: 0.84 },
      choice: { [mistakeQuestionId]: { choice: noMistakeId, probabilities: { [noMistakeId]: 0.88, "no-opening": 0.07 } } },
    },
    1,
  );
  assert.equal(evidence.source, "voice");
  assert.equal(evidence.stepId, "opening");
  assert.equal(evidence.checks["clear-opening"], 0.91);
  assert.equal(evidence.checks["one-example"], 0.84);
  assert.equal(evidence.mistakeId, noMistakeId);
  assert.equal(evidence.mistakeProbability, 0.88);
});

test("a check the model did not answer is left out, not guessed at zero", () => {
  const transcript = Array.from({ length: 20 }, () => "word").join(" ");
  const evidence = readVoiceAnswers(
    step,
    transcript,
    { noul: { [checkQuestionId("clear-opening")]: 0.9 }, choice: {} },
    1,
  );
  assert.equal(evidence.checks["clear-opening"], 0.9);
  assert.ok(!("one-example" in evidence.checks));
  assert.equal(evidence.mistakeId, undefined);
});
