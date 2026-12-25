import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  addDays, buildPlan, daysBetween, dueToday, isLearned, recallWentWell,
  rememberMistake, reviewGaps, streakFrom, toDay, todayFor,
} from "./plan.js";

test("a day is the learner's own day, not UTC", () => {
  // 7pm UTC on the 24th is already the 25th in Lagos and in India.
  assert.equal(toDay(new Date("2026-12-24T19:30:00Z")), "2026-12-25");
  assert.equal(toDay(new Date("2026-12-24T18:00:00Z"), 0), "2026-12-24");
});

test("day arithmetic crosses months and years", () => {
  assert.equal(addDays("2026-12-25", 10), "2027-01-04");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(daysBetween("2026-12-25", "2027-01-24"), 30);
});

test("a mistake comes back after one day, then three, seven and fourteen", () => {
  const made = { lessonId: "paper-boat", stepId: "corners", mistakeId: "gap-at-centre" };
  let memory = rememberMistake(made, "2026-12-25");
  assert.equal(memory.dueOn, "2026-12-26");

  const seen: string[] = [];
  for (let i = 0; i < reviewGaps.length; i += 1) {
    memory = recallWentWell(memory, memory.dueOn);
    seen.push(daysBetween(memory.lastSeen, memory.dueOn).toString());
  }
  assert.deepEqual(seen, ["3", "7", "14", "14"]);
  assert.equal(isLearned(memory), true);
});

test("making the same mistake again sends it back to the start", () => {
  const made = { lessonId: "paper-boat", stepId: "corners", mistakeId: "gap-at-centre" };
  let memory = rememberMistake(made, "2026-12-25");
  memory = recallWentWell(memory, "2026-12-26");
  memory = recallWentWell(memory, "2026-12-29");
  assert.equal(memory.timesRight, 2);

  const again = rememberMistake(made, "2027-01-02");
  assert.equal(again.timesRight, 0);
  assert.equal(again.dueOn, "2027-01-03");
});

test("only mistakes that are due and not learned come back", () => {
  const base = { lessonId: "l", stepId: "s", mistakeId: "m" };
  const due = { ...base, mistakeId: "due", timesRight: 1, lastSeen: "2026-12-20", dueOn: "2026-12-23" };
  const later = { ...base, mistakeId: "later", timesRight: 1, lastSeen: "2026-12-24", dueOn: "2026-12-27" };
  const learned = { ...base, mistakeId: "learned", timesRight: 4, lastSeen: "2026-12-01", dueOn: "2026-12-02" };
  const names = dueToday([due, later, learned], "2026-12-25").map((m) => m.mistakeId);
  assert.deepEqual(names, ["due"]);
});

test("the plan mixes fields rather than grinding one", () => {
  const plan = buildPlan({
    goal: "get ready for a junior web job",
    minutesADay: 20,
    startedOn: "2026-12-25",
    lessonIds: ["first-web-page", "tell-me-about-yourself"],
  });
  assert.equal(plan.days.length, 30);
  assert.equal(plan.days[0]?.lessonId, "first-web-page");
  assert.equal(plan.days[1]?.lessonId, "tell-me-about-yourself");
  assert.equal(plan.days[29]?.day, "2027-01-23");
  // Some days are from memory, but never the first.
  assert.equal(plan.days[0]?.fromMemory, false);
  assert.ok(plan.days.some((d) => d.fromMemory));
});

test("an empty library gives an empty plan rather than a broken one", () => {
  const plan = buildPlan({ goal: "g", minutesADay: 10, startedOn: "2026-12-25", lessonIds: [] });
  assert.deepEqual(plan.days, []);
});

test("today shows one thing to do, plus anything due", () => {
  const plan = buildPlan({ goal: "g", minutesADay: 20, startedOn: "2026-12-25", lessonIds: ["first-web-page"] });
  const memory = { lessonId: "first-web-page", stepId: "heading", mistakeId: "tag-not-closed", timesRight: 0, lastSeen: "2026-12-24", dueOn: "2026-12-25" };
  const today = todayFor(plan, [memory], "2026-12-25");
  assert.equal(today?.lessonId, "first-web-page");
  assert.equal(today?.review.length, 1);
  // A day outside the plan is not invented.
  assert.equal(todayFor(plan, [], "2027-06-01"), undefined);
});

test("one missed day a week costs nothing", () => {
  // Did the 22nd, 23rd and 25th. The 24th was missed, and that is allowed.
  const streak = streakFrom(["2026-12-22", "2026-12-23", "2026-12-25"], "2026-12-25");
  assert.equal(streak.current, 3);
  assert.equal(streak.missesLeft, 0);

  // Two missed days in a row ends it.
  const broken = streakFrom(["2026-12-20", "2026-12-21", "2026-12-25"], "2026-12-25");
  assert.equal(broken.current, 1);
});

test("not having done today yet does not count as a miss", () => {
  const streak = streakFrom(["2026-12-23", "2026-12-24"], "2026-12-25");
  assert.equal(streak.current, 2);
  assert.equal(streak.missesLeft, 1);
});

test("no days done is a streak of nothing, not a crash", () => {
  assert.deepEqual(streakFrom([], "2026-12-25"), { current: 0, longest: 0, missesLeft: 1 });
});
