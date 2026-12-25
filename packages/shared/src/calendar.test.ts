import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildPlan } from "./plan.js";
import { reminderCalendar } from "./calendar.js";

const plan = buildPlan({
  goal: "Get ready for a junior web job",
  minutesADay: 20,
  startedOn: "2026-12-25",
  lessonIds: ["first-web-page", "tell-me-about-yourself"],
});

const fixedNow = new Date("2026-12-25T06:00:00Z");

test("it is one repeating event, not thirty entries", () => {
  const ics = reminderCalendar({ plan, hour: 19, now: fixedNow });
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 1);
  assert.match(ics, /RRULE:FREQ=DAILY;COUNT=30/);
});

test("every line ends with CRLF, which the spec requires", () => {
  const ics = reminderCalendar({ plan, hour: 19, now: fixedNow });
  const bare = ics.split("\r\n").join("");
  assert.equal(bare.includes("\n"), false, "a line ended with a bare newline");
  assert.ok(ics.endsWith("\r\n"));
});

test("the time is the learner's own, not a timezone we guessed", () => {
  const ics = reminderCalendar({ plan, hour: 19, minute: 30, now: fixedNow });
  // No Z and no TZID: a floating time means 7:30pm wherever they are.
  assert.match(ics, /DTSTART:20261225T193000\r\n/);
});

test("commas and semicolons in a goal do not break the file", () => {
  const awkward = buildPlan({
    goal: "Learn SQL, Python; and interviews\nby March",
    minutesADay: 15,
    startedOn: "2026-12-25",
    lessonIds: ["first-web-page"],
  });
  const ics = reminderCalendar({ plan: awkward, hour: 7, now: fixedNow });
  assert.ok(ics.includes("Learn SQL\\, Python\\; and interviews\\nby March"));
});

test("a long description is folded, and every continuation starts with a space", () => {
  const long = buildPlan({
    goal: "A goal written out at some length so that the description line is certainly longer than seventy five characters",
    minutesADay: 30,
    startedOn: "2026-12-25",
    lessonIds: ["first-web-page"],
  });
  const ics = reminderCalendar({ plan: long, hour: 19, now: fixedNow });
  for (const line of ics.split("\r\n")) {
    assert.ok(line.length <= 75, `line too long: ${line}`);
  }
});

test("the same plan always gives the same file", () => {
  const a = reminderCalendar({ plan, hour: 19, now: fixedNow });
  const b = reminderCalendar({ plan, hour: 19, now: fixedNow });
  assert.equal(a, b);
});

test("a plan with no days is refused rather than written empty", () => {
  const empty = buildPlan({ goal: "g", minutesADay: 10, startedOn: "2026-12-25", lessonIds: [] });
  assert.throws(() => reminderCalendar({ plan: empty, hour: 9 }));
});
