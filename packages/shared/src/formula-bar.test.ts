import { test } from "node:test";
import assert from "node:assert/strict";
import {
  asksAboutCellContent,
  clickTheCellLine,
  formulaBarInstruction,
  shouldAskForFormulaBar,
} from "./formula-bar.js";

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

/**
 * The rule must not fire on code. On a real laptop, "why does my total show
 * NaN" asked about a VS Code window got the click-the-cell reply, and the good
 * answer the model had already written was thrown away. Spreadsheet words are
 * ordinary words in code.
 */
test("a code question is never sent to the formula bar, whatever words it uses", () => {
  const codeQuestions = [
    "why does my total show NaN",
    "the sum function returns undefined",
    "why is count always zero here",
    "this function is not a function",
    "my range loop goes one too far",
    "why is this reference null",
    "total is not defined on line 12",
  ];
  for (const question of codeQuestions) {
    assert.equal(
      shouldAskForFormulaBar({ question, screenKind: "editor", formulaBar: "", hasFiles: false }),
      false,
      question,
    );
  }
});

test("the same words on a real spreadsheet still ask for the formula bar", () => {
  assert.equal(
    shouldAskForFormulaBar({
      question: "why does my total show the wrong number",
      screenKind: "spreadsheet",
      formulaBar: "",
      hasFiles: false,
    }),
    true,
  );
});

test("a readable formula bar is answered from, not asked for again", () => {
  assert.equal(
    shouldAskForFormulaBar({
      question: "is my total right",
      screenKind: "spreadsheet",
      formulaBar: "=SUM(B2:B6)",
      hasFiles: false,
    }),
    false,
  );
});

test("connected files beat a picture, so no formula bar is needed", () => {
  assert.equal(
    shouldAskForFormulaBar({ question: "is my total right", screenKind: "spreadsheet", formulaBar: "", hasFiles: true }),
    false,
  );
});

test("a question about how it looks never asks for the formula bar", () => {
  assert.equal(
    shouldAskForFormulaBar({
      question: "why is this row green",
      screenKind: "spreadsheet",
      formulaBar: "",
      hasFiles: false,
    }),
    false,
  );
});

test("an unknown screen is not treated as a spreadsheet", () => {
  for (const screenKind of ["terminal", "browser", "design", "other"] as const) {
    assert.equal(
      shouldAskForFormulaBar({ question: "is my total right", screenKind, formulaBar: "", hasFiles: false }),
      false,
      screenKind,
    );
  }
});
