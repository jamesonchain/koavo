import { strict as assert } from "node:assert";
import { test } from "node:test";
import { confirmLine, withoutLineNumbers, placeToLook } from "./line-reference.js";

const file = {
  path: "src/app.js",
  text: ["const a = 1;", "if (a == '1') {", "  console.log('yes');", "}"].join("\n"),
};

test("a quoted line that really is at that number is confirmed", () => {
  const verdict = confirmLine(2, "if (a == '1') {", [file]);
  assert.deepEqual(verdict, { kind: "confirmed", path: "src/app.js", line: 2 });
});

test("spacing on a screen does not have to match the file exactly", () => {
  const verdict = confirmLine(3, "console.log('yes');", [file]);
  assert.equal(verdict.kind, "confirmed");
});

test("one row out is forgiven, because a wrapped line puts the number one row off", () => {
  const verdict = confirmLine(1, "if (a == '1') {", [file]);
  assert.deepEqual(verdict, { kind: "confirmed", path: "src/app.js", line: 2 });
});

test("two rows out is a different line, not a near miss", () => {
  const verdict = confirmLine(4, "if (a == '1') {", [file]);
  assert.deepEqual(verdict, { kind: "wrong" });
});

test("with no connected code there is nothing to confirm against", () => {
  assert.deepEqual(confirmLine(2, "if (a == '1') {", []), { kind: "unknown" });
});

test("a number with no quoted line is never confirmed", () => {
  assert.deepEqual(confirmLine(2, "", [file]), { kind: "unknown" });
});

test("a line number past the end of every file we hold is unknown, not wrong", () => {
  assert.deepEqual(confirmLine(900, "if (a == '1') {", [file]), { kind: "unknown" });
});

test("an unconfirmed answer loses its line numbers and still reads", () => {
  assert.equal(
    withoutLineNumbers("The problem is on line 42, where you compare with =="),
    "The problem is on that line, where you compare with ==",
  );
  assert.equal(withoutLineNumbers("Look at lines 12 to 14"), "Look at those lines");
  assert.equal(withoutLineNumbers("Check line 7."), "Check that line.");
  assert.equal(withoutLineNumbers("Open app.js:42 and read it"), "Open app.js and read it");
});

test("an answer with no line number is left exactly as it was", () => {
  const said = "Your total is text, not a number. Retype it without the space.";
  assert.equal(withoutLineNumbers(said), said);
});

test("a confirmed place names the file and the line", () => {
  const verdict = confirmLine(2, "if (a == '1') {", [file]);
  assert.deepEqual(placeToLook("line 2 of app.js", verdict), {
    text: "src/app.js, line 2",
    droppedLine: false,
  });
});

test("an unconfirmed place keeps the file and loses the number", () => {
  assert.deepEqual(placeToLook("line 42 in app.js", { kind: "unknown" }), {
    text: "that line in app.js",
    droppedLine: true,
  });
});

test("a place that never had a number is untouched", () => {
  assert.deepEqual(placeToLook("cell B7", { kind: "unknown" }), {
    text: "cell B7",
    droppedLine: false,
  });
});
