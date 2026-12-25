import { strict as assert } from "node:assert";
import { test } from "node:test";
import { findCodeMistake, hasUnclosedAttributeQuote, htmlMistakeRules, readCodeRun, unclosedTags } from "./code.js";
import type { LessonStep } from "../types.js";

const step: LessonStep = {
  id: "heading",
  say: "Add a heading with your name in it.",
  checks: [{ id: "h1", statement: "Is there a level one heading?" }],
  mistakes: [{ id: "tag-not-closed", looksLike: "A tag was opened and never closed.", spokenFix: "Close the tag." }],
  viewHint: "",
  minSeconds: 5,
  hints: { think: "", whereToLook: "", theFix: "", example: "" },
};

test("a passing test is certain, not a probability", () => {
  const evidence = readCodeRun(step, { ran: true, outcomes: [{ checkId: "h1", passed: true }], source: "<h1>Asha</h1>" });
  assert.equal(evidence.checks["h1"], 1);
  assert.equal(evidence.usable, 1);
  assert.equal(evidence.mistakeId, undefined);
});

test("code that could not run is not judged", () => {
  const evidence = readCodeRun(step, { ran: false, outcomes: [], source: "<h1>", error: "took too long" });
  assert.equal(evidence.usable, 0);
  assert.deepEqual(evidence.checks, {});
});

test("finds a tag that was opened and never closed", () => {
  assert.deepEqual(unclosedTags("<h1>Asha"), ["h1"]);
  assert.deepEqual(unclosedTags("<div><p>hi</p>"), ["div"]);
  assert.deepEqual(unclosedTags("<h1>Asha</h1>"), []);
});

test("a tag that never takes a closing tag is not reported as unclosed", () => {
  assert.deepEqual(unclosedTags('<img src="a.jpg" alt="me">'), []);
  assert.deepEqual(unclosedTags("<p>hi<br>there</p>"), []);
});

test("a tag inside a comment is not counted", () => {
  assert.deepEqual(unclosedTags("<!-- <h1> --><p>hi</p>"), []);
});

test("finds an attribute whose quote never closes", () => {
  assert.equal(hasUnclosedAttributeQuote('<img src="a.jpg" alt="me>'), true);
  assert.equal(hasUnclosedAttributeQuote('<img src="a.jpg" alt="me">'), false);
});

test("finds a link with no address", () => {
  assert.equal(findCodeMistake("<a>click here</a>", htmlMistakeRules), "link-with-no-address");
  assert.equal(findCodeMistake('<a href="">click</a>', htmlMistakeRules), "link-with-no-address");
  assert.equal(findCodeMistake('<a href="https://example.com">click</a>', htmlMistakeRules), undefined);
});

test("finds an image with no alt text", () => {
  assert.equal(findCodeMistake('<img src="a.jpg">', htmlMistakeRules), "image-with-no-alt");
  assert.equal(findCodeMistake('<img src="a.jpg" alt="my photo">', htmlMistakeRules), undefined);
});

test("a failed test with a known mistake names it with certainty", () => {
  const evidence = readCodeRun(step, { ran: true, outcomes: [{ checkId: "h1", passed: false }], source: "<h1>Asha" });
  assert.equal(evidence.checks["h1"], 0);
  assert.equal(evidence.mistakeId, "tag-not-closed");
  assert.equal(evidence.mistakeProbability, 1);
});

test("a failed test with no rule match names no mistake rather than inventing one", () => {
  const evidence = readCodeRun(step, { ran: true, outcomes: [{ checkId: "h1", passed: false }], source: "<p>Asha</p>" });
  assert.equal(evidence.mistakeId, undefined);
});

test("passing tests never trigger a mistake rule", () => {
  const evidence = readCodeRun(step, {
    ran: true,
    outcomes: [{ checkId: "h1", passed: true }],
    source: '<h1>Asha</h1><img src="a.jpg">',
  });
  assert.equal(evidence.mistakeId, undefined);
});
