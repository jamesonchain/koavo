import assert from "node:assert/strict";
import { test } from "node:test";
import { highlightHtml, lineForMistake } from "../highlight-html.ts";

const samples = [
  "<h1>Asha</h1>",
  "<h1>Asha",
  '<img src="cat.jpg" alt="a cat">',
  '<img src="cat.jpg alt="a cat">',
  "<style>body { color: red; font-family: serif; }</style>",
  "<!-- a comment -->",
  "<!-- never closed",
  "<ul>\n  <li>one</li>\n  <li>two</li>\n</ul>",
  "plain text with < and > loose",
  "",
  "\n\n",
  "<<>>",
  '<a href="https://example.com">Read the news</a>',
  "<div class='card'>text</div>",
  "line one\nline two\nline three",
  "<style>\n.card {\n  padding: 16px;\n}\n</style>",
  "<script>alert('x')</script>",
];

// The highlighted layer sits exactly under the textarea. If a single
// character is dropped, duplicated or moved, every line below it drifts and
// the cursor stops matching the text. So this is the property that matters.
test("highlighting never changes the characters", () => {
  for (const sample of samples) {
    const rebuilt = highlightHtml(sample)
      .map((line) => line.map((token) => token.text).join(""))
      .join("\n");
    assert.equal(rebuilt, sample, `changed: ${JSON.stringify(sample)}`);
  }
});

test("it keeps one row per line, so line numbers stay in step", () => {
  for (const sample of samples) {
    assert.equal(highlightHtml(sample).length, sample.split("\n").length, sample);
  }
});

test("random junk still comes back unchanged", () => {
  const alphabet = `<>/"'= abcdiv{};:\n-!`;
  for (let run = 0; run < 400; run += 1) {
    let text = "";
    const length = run % 40;
    for (let i = 0; i < length; i += 1) {
      text += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const rebuilt = highlightHtml(text)
      .map((line) => line.map((token) => token.text).join(""))
      .join("\n");
    assert.equal(rebuilt, text, `changed: ${JSON.stringify(text)}`);
  }
});

test("a tag and its name are coloured apart from the text", () => {
  const [first] = highlightHtml("<h1>Asha</h1>");
  assert.ok(first?.some((token) => token.kind === "tag" && token.text === "h1"));
  assert.ok(first?.some((token) => token.kind === "plain" && token.text === "Asha"));
});

test("the chalk mark lands on the line that is actually wrong", () => {
  assert.equal(lineForMistake("<h1>Asha</h1>\n<p>Hello", "tag-not-closed"), 2);
  assert.equal(lineForMistake('<p>ok</p>\n<img src="a.jpg">', "image-with-no-alt"), 2);
  // An img never needs closing, so it must not be blamed for an open tag.
  assert.equal(lineForMistake('<img src="a.jpg">', "tag-not-closed"), undefined);
  // No guess is better than blaming line one.
  assert.equal(lineForMistake("<h1>fine</h1>", "something-unknown"), undefined);
  assert.equal(lineForMistake("<h1>fine</h1>", undefined), undefined);
});
