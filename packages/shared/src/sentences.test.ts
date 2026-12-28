import { test } from "node:test";
import assert from "node:assert/strict";
import { firstSentenceAndRest } from "./sentences.js";

test("the first sentence comes out on its own", () => {
  const { first, rest } = firstSentenceAndRest(
    "All three calls read the same stale count. Use the updater form instead.",
  );
  assert.equal(first, "All three calls read the same stale count.");
  assert.equal(rest, "Use the updater form instead.");
});

test("a Hindi full stop ends a sentence too", () => {
  const { first, rest } = firstSentenceAndRest("यह लाइन गलत है। इसे ऐसे ठीक कीजिए।");
  assert.equal(first, "यह लाइन गलत है।");
  assert.equal(rest, "इसे ऐसे ठीक कीजिए।");
});

test("one sentence stays whole, with nothing left over", () => {
  const { first, rest } = firstSentenceAndRest("Your loop runs one step too far.");
  assert.equal(first, "Your loop runs one step too far.");
  assert.equal(rest, "");
});

test("a tiny opener is joined to the next sentence, not voiced alone", () => {
  const { first, rest } = firstSentenceAndRest("Yes. The range goes one step too far. Drop the plus one.");
  assert.equal(first, "Yes. The range goes one step too far.");
  assert.equal(rest, "Drop the plus one.");
});

test("a question mark ends a sentence", () => {
  const { first } = firstSentenceAndRest("Did you save the file? That is usually it.");
  assert.equal(first, "Did you save the file?");
});

test("empty text gives nothing back, not a crash", () => {
  assert.deepEqual(firstSentenceAndRest("   "), { first: "", rest: "" });
});

test("the two halves together are the whole answer", () => {
  const text = "The total is typed in, not a formula. Put =SUM(B2:B6) in B7 instead.";
  const { first, rest } = firstSentenceAndRest(text);
  assert.equal(`${first} ${rest}`.trim(), text);
});
