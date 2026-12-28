import { strict as assert } from "node:assert";
import { test } from "node:test";

process.env["SARVAM_MODE"] = "replay";
const { makeRecap, recapReadiness } = await import("./recap.js");

/**
 * The recap invented a fix on a real laptop. With no coach answer at all, it
 * reported that a spreadsheet formula had been fixed with IFERROR, which was
 * never said by anyone: it was written from the questions alone.
 *
 * Two rules come out of that. A recap needs at least one answer the check
 * trusted, and a fix is only called fixed when something confirmed it.
 */

const them = (content: string) => ({ role: "user" as const, content });
const coach = (content: string, trustworthy: boolean, confirmed = false) => ({
  role: "assistant" as const,
  content,
  trustworthy,
  confirmed,
});

test("questions with no answer at all are not recapped", async () => {
  const turns = [them("why is my total wrong"), them("hello?"), them("are you there")];
  assert.equal(recapReadiness(turns).worthRecapping, false);
  // And nothing is sent to a model, so nothing can be invented.
  assert.equal(await makeRecap(turns, "en"), undefined);
});

test("an empty session is not recapped", async () => {
  assert.equal(recapReadiness([]).worthRecapping, false);
  assert.equal(await makeRecap([], "en"), undefined);
});

test("answers the check did not trust are not recapped", async () => {
  const turns = [
    them("why does this crash"),
    coach("I am not sure from what I can see. Try zooming in.", false),
    them("now?"),
    coach("I still cannot read that.", false),
  ];
  assert.equal(recapReadiness(turns).worthRecapping, false);
  assert.equal(await makeRecap(turns, "en"), undefined);
});

test("one trusted answer is enough to be worth recapping", () => {
  const turns = [them("why does this crash"), coach("Line 12 reads before the file is open.", true)];
  assert.equal(recapReadiness(turns).worthRecapping, true);
});

test("a fix nobody confirmed is not called fixed", () => {
  const turns = [them("why does this crash"), coach("Line 12 reads before the file is open.", true)];
  assert.equal(recapReadiness(turns).fixConfirmed, false);
});

test("a fix the learner confirmed is called fixed", () => {
  const turns = [
    them("why does this crash"),
    coach("Line 12 reads before the file is open.", true, true),
  ];
  assert.equal(recapReadiness(turns).fixConfirmed, true);
});

test("confirming an untrusted answer does not make the session recappable", () => {
  // A learner can tap "that worked" on anything. It confirms a fix; it is not
  // evidence that the coach ever said something usable.
  const turns = [them("why does this crash"), coach("I am not sure.", false, true)];
  assert.equal(recapReadiness(turns).worthRecapping, false);
});
