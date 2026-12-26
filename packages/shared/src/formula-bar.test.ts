import { test } from "node:test";
import assert from "node:assert/strict";
import { asksAboutCellContent, clickTheCellLine, formulaBarInstruction } from "./formula-bar.js";

test("a question about a total needs the formula bar", () => {
  for (const question of [
    "why is my total wrong?",
    "is the SUM right?",
    "my total is not updating",
    "what formula should go in B7?",
    "did I add up the costs correctly?",
    "is this cell hardcoded?",
    "check the range in that function",
  ]) {
    assert.equal(asksAboutCellContent(question), true, question);
  }
});

test("a question about a total in Hindi needs it too", () => {
  for (const question of [
    "मेरा टोटल गलत क्यों है",
    "यहाँ कौन सा फ़ॉर्मूला लगेगा",
    "इस सेल में क्या है",
  ]) {
    assert.equal(asksAboutCellContent(question), true, question);
  }
});

test("a question about how it looks does not", () => {
  for (const question of [
    "why is the text red?",
    "how do I make this chart bigger?",
    "can you centre the heading?",
    "why is this not working?",
  ]) {
    assert.equal(asksAboutCellContent(question), false, question);
  }
});

test("the line to speak exists in every interface language", () => {
  for (const id of ["en", "hi", "ta"]) {
    const line = clickTheCellLine(id);
    assert.ok(line.length > 20, id);
    assert.ok(!line.includes("-"), `${id} must have no dashes: it is read out`);
  }
});

test("an unknown language falls back to English rather than silence", () => {
  assert.equal(clickTheCellLine("bn"), clickTheCellLine("en"));
});

test("the model is told the two look identical", () => {
  assert.match(formulaBarInstruction, /look identical/);
});
