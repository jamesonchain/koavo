import { strict as assert } from "node:assert";
import { test } from "node:test";
import { initialState, reduce, type CoachEvent, type CoachState, type Effect } from "./machine.js";
import type { Evidence, Lesson } from "./types.js";
import { commonLines, spokenLines } from "./spoken-lines.js";
import { lineKey } from "./line-keys.js";

const lesson: Lesson = {
  id: "paper-boat",
  title: "Fold a paper boat",
  source: "camera",
  steps: [
    {
      id: "s1",
      say: "Fold the sheet in half, short edge to short edge.",
      checks: [{ id: "folded", statement: "Is the sheet folded in half?" }],
      mistakes: [
        { id: "long-edge", looksLike: "Folded the long way.", spokenFix: "Turn it and fold the short edges together.", slowerFix: "Turn the paper so the short edges meet. Bring one short edge down to the other." },
      ],
      viewHint: "Hold the paper flat, facing the camera.",
      minSeconds: 4,
      hints: { think: "Which edges are shorter?", whereToLook: "Look at the top edge.", theFix: "Bring the short edges together.", example: "Like closing a book the short way." },
    },
    {
      id: "s2",
      say: "Fold it in half again, side to side, then open it.",
      checks: [{ id: "centre", statement: "Is there a centre crease?" }],
      mistakes: [{ id: "left-folded", looksLike: "Left folded instead of opened.", spokenFix: "Open it back up. You only need the line." }],
      viewHint: "Lay it flat so the crease shows.",
      minSeconds: 3,
      hints: { think: "What is the crease for?", whereToLook: "Look at the middle.", theFix: "Open the paper again.", example: "A crease is a guide, not a fold." },
    },
  ],
};

function evidence(partial: Partial<Evidence> = {}): Evidence {
  return { source: "camera", usable: 0.9, checks: { folded: 0.95 }, stepId: "s1", viewCount: 1, ...partial };
}

function run(events: readonly CoachEvent[]): { state: CoachState; effects: Effect[] } {
  let state = initialState();
  const effects: Effect[] = [];
  for (const event of events) {
    const next = reduce(lesson, state, event);
    state = next.state;
    effects.push(...next.effects);
  }
  return { state, effects };
}

const kinds = (effects: readonly Effect[]): string[] => effects.map((e) => e.type);

test("starting speaks the first step, watches, and loads the next step's audio early", () => {
  const { state, effects } = run([{ type: "start" }]);
  assert.equal(state.phase, "showing");
  assert.deepEqual(kinds(effects), ["speak", "start_watching", "preload_step_audio"]);
  assert.equal(effects[2]?.type === "preload_step_audio" && effects[2].stepId, "s2");
});

test("a pass moves to the next step and records how it was confirmed", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence(), secondsOnStep: 8 },
  ]);
  assert.equal(state.stepIndex, 1);
  const recorded = effects.find((e) => e.type === "record_result");
  assert.ok(recorded && recorded.type === "record_result");
  assert.equal(recorded.result.outcome, "passed");
  assert.equal(recorded.result.confirmedBy, "evidence");
  assert.equal(recorded.result.hintsUsed, 0);
});

test("a wrong step plays the look again sound and speaks the written fix", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence({ checks: { folded: 0.1 }, mistakeId: "long-edge", mistakeProbability: 0.9 }), secondsOnStep: 8 },
  ]);
  assert.equal(state.phase, "correcting");
  assert.equal(state.stepIndex, 0, "a wrong step does not move on");
  const spoken = effects.find((e) => e.type === "speak" && e.kind === "fix");
  assert.equal(spoken?.type === "speak" && spoken.text, "Turn it and fold the short edges together.");
  assert.ok(kinds(effects).includes("play_sound"));
});

test("the same mistake twice plays the slower words and shows the photo full screen", () => {
  const wrong: CoachEvent = {
    type: "evidence",
    evidence: evidence({ checks: { folded: 0.1 }, mistakeId: "long-edge", mistakeProbability: 0.9 }),
    secondsOnStep: 8,
  };
  const { effects } = run([{ type: "start" }, { type: "step_spoken" }, wrong, wrong]);
  const spoken = effects.filter((e) => e.type === "speak");
  const last = spoken[spoken.length - 1];
  assert.ok(last?.type === "speak" && last.text.startsWith("Turn the paper so the short edges meet"));
  const reference = effects.filter((e) => e.type === "show_reference");
  assert.equal(reference.some((e) => e.type === "show_reference" && e.full), true);
});

test("the hint ladder climbs one rung at a time and never jumps to the answer", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "hint_requested" },
    { type: "hint_requested" },
  ]);
  const hints = effects.filter((e) => e.type === "speak" && e.kind === "hint");
  assert.equal(hints.length, 2);
  assert.equal(hints[0]?.type === "speak" && hints[0].text, "Which edges are shorter?");
  assert.equal(hints[1]?.type === "speak" && hints[1].text, "Look at the top edge.");
  assert.equal(state.hintsUsed, 2);
});

test("how much help a step needed is recorded with its result", () => {
  const { effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "hint_requested" },
    { type: "evidence", evidence: evidence(), secondsOnStep: 8 },
  ]);
  const recorded = effects.find((e) => e.type === "record_result");
  assert.equal(recorded?.type === "record_result" && recorded.result.hintsUsed, 1);
});

test("a poor view asks for a better one and holds the first view", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence({ usable: 0.2 }), secondsOnStep: 8 },
  ]);
  assert.equal(state.phase, "asking_better_view");
  assert.ok(state.heldEvidence);
  const spoken = effects.find((e) => e.type === "speak" && e.kind === "view_hint");
  assert.equal(spoken?.type === "speak" && spoken.text, "Hold the paper flat, facing the camera.");
});

test("after two unclear views it says it cannot tell instead of guessing", () => {
  const unclear: CoachEvent = { type: "evidence", evidence: evidence({ checks: { folded: 0.55 } }), secondsOnStep: 8 };
  const { state, effects } = run([{ type: "start" }, { type: "step_spoken" }, unclear, unclear]);
  assert.equal(state.stepIndex, 0, "it never moves on from a step it could not confirm");
  const spoken = effects.filter((e) => e.type === "speak");
  const last = spoken[spoken.length - 1];
  assert.ok(last?.type === "speak" && last.text.includes("I cannot tell from here"));
});

test("confirming by hand moves on but is recorded as not confirmed", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "confirm_by_hand", secondsOnStep: 9 },
  ]);
  assert.equal(state.stepIndex, 1);
  const recorded = effects.find((e) => e.type === "record_result");
  assert.equal(recorded?.type === "record_result" && recorded.result.outcome, "not_confirmed");
  assert.equal(recorded?.type === "record_result" && recorded.result.confirmedBy, "user");
});

test("skipping a step is recorded as skipped, not as a pass", () => {
  const { effects } = run([{ type: "start" }, { type: "step_spoken" }, { type: "next", secondsOnStep: 2 }]);
  const recorded = effects.find((e) => e.type === "record_result");
  assert.equal(recorded?.type === "record_result" && recorded.result.outcome, "skipped");
});

test("an answer about a step we have already left is thrown away", () => {
  const { state } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence(), secondsOnStep: 8 },
    { type: "evidence", evidence: evidence({ stepId: "s1", checks: { folded: 0.1 }, mistakeId: "long-edge", mistakeProbability: 0.95 }), secondsOnStep: 1 },
  ]);
  assert.equal(state.stepIndex, 1);
  assert.equal(state.phase, "showing");
});

test("pause stops watching and resume starts it again", () => {
  const paused = run([{ type: "start" }, { type: "step_spoken" }, { type: "pause" }]);
  assert.equal(paused.state.phase, "paused");
  assert.ok(kinds(paused.effects).includes("stop_watching"));

  const resumed = reduce(lesson, paused.state, { type: "resume" });
  assert.equal(resumed.state.phase, "watching");
  assert.ok(kinds(resumed.effects).includes("start_watching"));
});

test("nothing happens while paused", () => {
  const paused = run([{ type: "start" }, { type: "step_spoken" }, { type: "pause" }]);
  const after = reduce(lesson, paused.state, { type: "evidence", evidence: evidence(), secondsOnStep: 9 });
  assert.equal(after.state.phase, "paused");
  assert.equal(after.state.stepIndex, 0);
  assert.deepEqual(after.effects, []);
});

test("going back repeats the earlier step", () => {
  const forward = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence(), secondsOnStep: 8 },
  ]);
  const back = reduce(lesson, forward.state, { type: "back" });
  assert.equal(back.state.stepIndex, 0);
  const spoken = back.effects.find((e) => e.type === "speak" && e.kind === "step");
  assert.equal(spoken?.type === "speak" && spoken.text, lesson.steps[0]?.say);
});

test("the last step finishes the lesson", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence(), secondsOnStep: 8 },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence({ stepId: "s2", checks: { centre: 0.93 } }), secondsOnStep: 8 },
  ]);
  assert.equal(state.phase, "finished");
  assert.ok(kinds(effects).includes("finished"));
  assert.equal(state.results.length, 2);
});

test("a pass that arrives before the step could really be done keeps watching quietly", () => {
  const { state, effects } = run([
    { type: "start" },
    { type: "step_spoken" },
    { type: "evidence", evidence: evidence(), secondsOnStep: 1 },
  ]);
  assert.equal(state.stepIndex, 0);
  assert.equal(state.phase, "watching");
  assert.equal(effects.filter((e) => e.type === "speak").length, 1, "it says nothing new");
});

test("a check that lands after stop does not start the camera again", () => {
  // The learner presses stop while a check is already on its way back.
  let { state } = reduce(lesson, initialState(), { type: "start" });
  state = reduce(lesson, state, { type: "step_spoken" }).state;

  const stopped = reduce(lesson, state, { type: "stop" });
  assert.equal(stopped.state.phase, "finished");
  assert.ok(stopped.effects.some((e) => e.type === "stop_watching"));

  const late = reduce(lesson, stopped.state, {
    type: "evidence",
    evidence: {
      source: "camera",
      usable: 0.99,
      checks: Object.fromEntries((lesson.steps[0]?.checks ?? []).map((c) => [c.id, 0.99])),
      stepId: lesson.steps[0]?.id ?? "",
      viewCount: 1,
    },
    secondsOnStep: 30,
  });

  assert.equal(late.state.phase, "finished");
  assert.deepEqual(late.effects, [], "a late answer must produce no effects at all");
});

test("stop is still honoured when the lesson has already finished", () => {
  let { state } = reduce(lesson, initialState(), { type: "start" });
  state = reduce(lesson, state, { type: "stop" }).state;
  const again = reduce(lesson, state, { type: "stop" });
  assert.equal(again.state.phase, "finished");
});

/**
 * Every spoken line must be findable by key, or a Hindi learner hears English.
 *
 * The web app looks a translation and a stored clip up by `stepId:role:ref`.
 * If the engine emits a key that was never collected by spokenLines, that
 * lookup misses, falls back to the English text, and plays the English clip,
 * confidently and silently. This is the test that stops that happening.
 */
test("every line key the engine emits is a line we collected", () => {
  const wrongFold = evidence({
    checks: { folded: 0.1 },
    mistakeId: "long-edge",
    mistakeProbability: 0.9,
  });
  const known = new Set([...spokenLines(lesson), ...commonLines].map((line) => lineKey(line)));

  // Walk the lesson the way a learner does, through every path that speaks.
  const paths: CoachEvent[][] = [
    [{ type: "start" }],
    // A wrong fold, then the same wrong fold again, which plays the slower line.
    [
      { type: "start" },
      { type: "evidence", evidence: wrongFold, secondsOnStep: 9 },
      { type: "evidence", evidence: wrongFold, secondsOnStep: 14 },
    ],
    // All four rungs of the hint ladder.
    [
      { type: "start" },
      { type: "hint_requested" },
      { type: "hint_requested" },
      { type: "hint_requested" },
      { type: "hint_requested" },
    ],
    [{ type: "start" }, { type: "again" }],
    [{ type: "start" }, { type: "slower" }],
    // A view too poor to judge, which asks for a better angle.
    [
      { type: "start" },
      { type: "evidence", evidence: evidence({ usable: 0.2 }), secondsOnStep: 9 },
    ],
    // A score in the uncertain middle, on the last view we allow. It admits it
    // cannot tell rather than guessing, which is the note line.
    [
      { type: "start" },
      { type: "evidence", evidence: evidence({ checks: { folded: 0.6 }, viewCount: 2 }), secondsOnStep: 9 },
    ],
  ];

  const seen = new Set<string>();
  for (const events of paths) {
    for (const effect of run(events).effects) {
      if (effect.type !== "speak") continue;
      seen.add(effect.lineKey);
      assert.ok(
        known.has(effect.lineKey),
        `the engine said "${effect.text}" under key ${effect.lineKey}, which no lesson line has`,
      );
    }
  }

  // And prove the walk actually exercised each kind, so a passing test is not
  // a test that spoke nothing.
  for (const role of ["step", "fix", "slower_fix", "hint", "view_hint", "note"]) {
    assert.ok(
      [...seen].some((key) => key.split(":")[1] === role),
      `no ${role} line was spoken, so this test did not check it`,
    );
  }
});
