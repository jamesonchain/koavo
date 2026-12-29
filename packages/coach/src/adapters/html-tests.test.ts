import { strict as assert } from "node:assert";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import { runHtmlTests, testedStepIds } from "./html-tests.js";
import { readCodeRun } from "./code.js";
import { decide } from "../decide.js";
import type { LessonStep } from "../types.js";

/** Parses the learner's HTML the way a browser would. */
function page(source: string) {
  const { document } = parseHTML(`<!doctype html><html><head></head><body>${source}</body></html>`);
  return { doc: document as unknown as Document, source };
}

/** A full document, for the steps that care about the head. */
function wholePage(source: string) {
  const { document } = parseHTML(source);
  return { doc: document as unknown as Document, source };
}

function stepFor(id: string, checkIds: readonly string[]): LessonStep {
  return {
    id,
    say: "Do the step.",
    checks: checkIds.map((c) => ({ id: c, statement: "Is it right?" })),
    mistakes: [{ id: "tag-not-closed", looksLike: "A tag was left open.", spokenFix: "Close the tag." }],
    viewHint: "",
    minSeconds: 0,
    hints: { think: "", whereToLook: "", theFix: "", example: "" },
  };
}

function allPassed(stepId: string, p: ReturnType<typeof page>): boolean {
  const outcomes = runHtmlTests(stepId, p);
  return outcomes.length > 0 && outcomes.every((o) => o.passed);
}

test("every step of the web page lesson has tests behind it", () => {
  const expected = ["heading", "paragraph", "list", "image", "link", "colour-and-font", "card", "fits-a-phone"];
  for (const id of expected) assert.ok(testedStepIds.includes(id), `no tests for step ${id}`);
});

test("a correct heading passes", () => {
  assert.equal(allPassed("heading", page("<h1>Asha Kumar</h1>")), true);
});

test("an empty heading does not pass", () => {
  assert.equal(allPassed("heading", page("<h1></h1>")), false);
});

test("a heading written with the wrong tag does not pass", () => {
  assert.equal(allPassed("heading", page("<h2>Asha Kumar</h2>")), false);
});

test("the heading test does not care how the learner wrote it", () => {
  // Extra attributes, different spacing and mixed case all still pass.
  assert.equal(allPassed("heading", page('<H1 class="name" >  Asha  </H1>')), true);
});

test("a paragraph inside the heading does not count as after it", () => {
  assert.equal(allPassed("paragraph", page("<h1>Asha <p>I like cricket a lot</p></h1>")), false);
});

test("a paragraph after the heading passes", () => {
  assert.equal(allPassed("paragraph", page("<h1>Asha</h1><p>I like cricket a lot</p>")), true);
});

test("a list needs three items that are really inside it", () => {
  assert.equal(allPassed("list", page("<ul><li>Cricket</li><li>Mangoes</li><li>Rain</li></ul>")), true);
  assert.equal(allPassed("list", page("<ul><li>Cricket</li><li>Mangoes</li></ul>")), false);
  assert.equal(allPassed("list", page("<li>Cricket</li><li>Mangoes</li><li>Rain</li>")), false);
});

test("three paragraphs are not a list", () => {
  assert.equal(allPassed("list", page("<p>Cricket</p><p>Mangoes</p><p>Rain</p>")), false);
});

test("an image needs both a source and real alt text", () => {
  assert.equal(allPassed("image", page('<img src="me.jpg" alt="a photo of me">')), true);
  assert.equal(allPassed("image", page('<img src="me.jpg">')), false);
  assert.equal(allPassed("image", page('<img src="me.jpg" alt="">')), false);
  assert.equal(allPassed("image", page('<img alt="a photo of me">')), false);
});

test("a link needs a real address and words to click", () => {
  assert.equal(allPassed("link", page('<a href="https://example.com">Read the news</a>')), true);
  assert.equal(allPassed("link", page("<a>Read the news</a>")), false);
  assert.equal(allPassed("link", page('<a href="">Read the news</a>')), false);
  assert.equal(allPassed("link", page('<a href="#">Read the news</a>')), false);
  assert.equal(allPassed("link", page('<a href="https://example.com"></a>')), false);
});

test("colour and font pass however the learner spells the CSS", () => {
  assert.equal(
    allPassed("colour-and-font", page("<style>body { background: #faf7f2; font-family: serif; }</style>")),
    true,
  );
  assert.equal(
    allPassed("colour-and-font", page("<style>body{background-color:cornsilk;font-family:'Anek Latin',sans-serif}</style>")),
    true,
  );
  assert.equal(allPassed("colour-and-font", page("<style>body { font-family: serif; }</style>")), false);
});

test("a card needs padding, rounding and something inside it", () => {
  assert.equal(
    allPassed("card", page('<div class="card"><p>hello there</p></div><style>.card{padding:16px;border-radius:10px}</style>')),
    true,
  );
  assert.equal(
    allPassed("card", page('<div class="card"></div><style>.card{padding:16px;border-radius:10px}</style>')),
    false,
    "an empty card is not a card",
  );
  assert.equal(
    allPassed("card", page('<div class="card"><p>hello</p></div><style>.card{padding:16px}</style>')),
    false,
    "a square card has not been rounded",
  );
});

test("fitting a phone needs the viewport tag in the head and a width limit", () => {
  const good = wholePage(
    '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">' +
      "<style>.card{max-width:40rem}</style></head><body><div class=card>hi</div></body></html>",
  );
  assert.equal(allPassed("fits-a-phone", good), true);

  const noViewport = wholePage(
    "<!doctype html><html><head><style>.card{max-width:40rem}</style></head><body>hi</body></html>",
  );
  assert.equal(allPassed("fits-a-phone", noViewport), false);

  const fixedWidth = wholePage(
    '<!doctype html><html><head><meta name="viewport" content="width=device-width">' +
      "<style>.card{width:600px}</style></head><body>hi</body></html>",
  );
  assert.equal(allPassed("fits-a-phone", fixedWidth), false);
});

test("a test that throws counts as a failure, never as a pass", () => {
  const broken = { doc: null as unknown as Document, source: "" };
  const outcomes = runHtmlTests("heading", broken);
  assert.ok(outcomes.length > 0);
  assert.ok(outcomes.every((o) => !o.passed));
});

test("end to end: correct code passes the step, and an unclosed tag is corrected by name", () => {
  const step = stepFor("heading", ["h1-exists", "h1-has-text"]);

  const right = page("<h1>Asha Kumar</h1>");
  const rightEvidence = readCodeRun(step, { ran: true, outcomes: runHtmlTests("heading", right), source: right.source });
  assert.deepEqual(decide({ step, evidence: rightEvidence, secondsOnStep: 12, seenMistakes: [] }), { kind: "pass" });

  // A browser repairs an unclosed h1, so every DOM test still passes and the
  // learner would be told they got it right with the bug still on the page.
  // The source rule is what catches it, which is why both exist.
  const wrong = page("<h1>Asha Kumar");
  const wrongRun = { ran: true, outcomes: runHtmlTests("heading", wrong), source: wrong.source };
  assert.ok(wrongRun.outcomes.every((o) => o.passed), "the repaired page really does pass its tests");

  const wrongEvidence = readCodeRun(step, wrongRun);
  assert.equal(wrongEvidence.mistakeId, "tag-not-closed", "a repaired page still has the bug that was typed");
  assert.deepEqual(
    Object.values(wrongEvidence.checks),
    [0, 0],
    "a step the source says is wrong cannot have a passing check",
  );
  assert.equal(
    decide({ step, evidence: wrongEvidence, secondsOnStep: 12, seenMistakes: [] }).kind,
    "correct",
    "the step must not pass",
  );

  const reallyWrong = page("<h1>Asha <div>Kumar</h1>");
  const reallyWrongRun = {
    ran: true,
    // Both of the step's checks must be answered, or the engine rightly treats
    // the step as unconfirmed rather than wrong.
    outcomes: [
      { checkId: "h1-exists", passed: false },
      { checkId: "h1-has-text", passed: true },
    ],
    source: reallyWrong.source,
  };
  const verdict = decide({
    step,
    evidence: readCodeRun(step, reallyWrongRun),
    secondsOnStep: 12,
    seenMistakes: [],
  });
  assert.equal(verdict.kind, "correct");
  assert.equal(verdict.kind === "correct" && verdict.mistakeId, "tag-not-closed");
});
