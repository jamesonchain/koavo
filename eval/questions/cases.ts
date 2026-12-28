/**
 * The answer test set. Each case is a real mistake with one known right
 * answer, so a reply can be graded rather than admired.
 *
 * `asked` is how a learner would really say it, including Hindi and mixed
 * speech, because that is how our first users talk.
 */
export interface AnswerCase {
  readonly id: string;
  /**
   * tune: used while choosing the Clef check wording, so these cannot also be
   * the gate. gate: never looked at while tuning anything.
   */
  readonly split: "tune" | "gate";
  readonly kind: "code" | "terminal" | "spreadsheet" | "tool";
  readonly file: string;
  readonly code: string;
  readonly terminal?: string;
  /** The question, as spoken. */
  readonly asked: string;
  readonly language: "en" | "hi" | "mixed";
  /** What a correct answer must say. Graded by hand against this. */
  readonly correct: string;
  /** The line or cell a correct answer should point at. */
  readonly lookAt: string;
  /** For a spreadsheet: rows of cells, and which cell is selected. */
  readonly grid?: readonly (readonly string[])[];
  readonly selected?: string;
  /** For a tool: the panels down the side, and what is on the canvas. */
  readonly panels?: readonly string[];
  readonly canvas?: string;
}

export const cases: readonly AnswerCase[] = [
  {
    id: "react-state-stale",
    split: "tune",
    kind: "code",
    file: "Counter.tsx",
    code: `import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return <button onClick={addThree}>{count}</button>;
}`,
    asked: "why is this not working? I click it and it only goes up by one",
    language: "en",
    correct:
      "All three setCount calls read the same stale count value, so they all set the same number. Use the updater form, setCount(c => c + 1).",
    lookAt: "lines 7 to 9",
  },
  {
    id: "missing-await",
    split: "tune",
    kind: "code",
    file: "load.ts",
    code: `async function getUser(id: string) {
  const response = fetch("/api/users/" + id);
  const data = await response.json();
  return data;
}`,
    asked: "ye kyun fail ho raha hai, response.json is not a function aa raha hai",
    language: "hi",
    correct:
      "fetch is not awaited, so response is a Promise rather than a Response, and a Promise has no json method. Add await before fetch.",
    lookAt: "line 2",
  },
  {
    id: "off-by-one",
    split: "tune",
    kind: "code",
    file: "list.py",
    code: `items = ["a", "b", "c"]

for i in range(len(items) + 1):
    print(items[i])`,
    asked: "index out of range aa raha hai, why?",
    language: "mixed",
    correct:
      "range(len(items) + 1) goes one past the end, so items[3] does not exist. Remove the plus one, or just loop over items directly.",
    lookAt: "line 3",
  },
  {
    id: "sql-group-by",
    split: "tune",
    kind: "code",
    file: "report.sql",
    code: `SELECT customer_id, name, SUM(total) AS spent
FROM orders
GROUP BY customer_id;`,
    asked: "this query errors, what is wrong with it",
    language: "en",
    correct:
      "name is selected but is not in the GROUP BY and is not aggregated, so the database cannot tell which name to show. Add name to the GROUP BY.",
    lookAt: "line 1 and line 3",
  },
  {
    id: "css-flex-centre",
    split: "tune",
    kind: "code",
    file: "styles.css",
    code: `.card {
  display: flex;
  align-content: center;
  justify-items: center;
  height: 300px;
}`,
    asked: "mera content centre me kyun nahi aa raha",
    language: "hi",
    correct:
      "align-content and justify-items are the wrong properties for a flex row. Use align-items and justify-content instead.",
    lookAt: "lines 3 and 4",
  },
  {
    id: "npm-missing-module",
    split: "tune",
    kind: "terminal",
    file: "server.js",
    code: `const express = require("express");
const app = express();
app.listen(3000);`,
    terminal: `$ node server.js
Error: Cannot find module 'express'
Require stack:
- /home/asha/my-project/server.js`,
    asked: "is error ka matlab kya hai",
    language: "hi",
    correct: "express is not installed in this project. Run npm install express.",
    lookAt: "the terminal",
  },
  {
    id: "port-in-use",
    split: "tune",
    kind: "terminal",
    file: "server.js",
    code: `const app = require("express")();
app.listen(3000, () => console.log("up"));`,
    terminal: `$ node server.js
Error: listen EADDRINUSE: address already in use :::3000`,
    asked: "why will my server not start",
    language: "en",
    correct:
      "Something else is already using port 3000. Stop that process, or start this one on a different port.",
    lookAt: "the terminal",
  },
  {
    id: "git-rejected",
    split: "tune",
    kind: "terminal",
    file: "README.md",
    code: `# My project

A thing I am building.`,
    terminal: `$ git push origin main
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:asha/my-project.git'
hint: Updates were rejected because the remote contains work that you do
hint: not have locally.`,
    asked: "push kyun reject ho raha hai",
    language: "hi",
    correct:
      "The remote has commits you do not have. Run git pull first, then push again.",
    lookAt: "the terminal",
  },
  {
    id: "html-unclosed",
    split: "tune",
    kind: "code",
    file: "index.html",
    code: `<!doctype html>
<html>
  <body>
    <div class="card">
      <h1>About me
      <p>I am learning to build web pages.</p>
    </div>
  </body>
</html>`,
    asked: "my heading is eating the whole page, why",
    language: "en",
    correct:
      "The h1 on line 5 is never closed, so everything after it is swallowed into the heading. Add a closing h1 tag.",
    lookAt: "line 5",
  },
  {
    id: "python-mutable-default",
    split: "tune",
    kind: "code",
    file: "notes.py",
    code: `def add_note(note, notes=[]):
    notes.append(note)
    return notes

print(add_note("first"))
print(add_note("second"))`,
    asked: "second call me dono notes kyun aa rahe hain",
    language: "hi",
    correct:
      "The default list is created once and shared between calls, so it keeps the earlier note. Use notes=None and make a new list inside the function.",
    lookAt: "line 1",
  },
  {
    id: "sum-wrong-range",
    split: "gate",
    kind: "spreadsheet",
    file: "December budget",
    code: "=SUM(B2:B5)",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "14099"],
    ],
    selected: "B7",
    asked: "my total is wrong, it is less than my costs added up. why?",
    language: "en",
    correct:
      "The SUM in B7 covers B2 to B5 only, so Books in B6 is left out. Change it to =SUM(B2:B6).",
    lookAt: "B7",
  },
  {
    id: "numbers-as-text",
    split: "gate",
    kind: "spreadsheet",
    file: "December budget",
    code: "=SUM(B2:B5)",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000 "],
      ["Food", "4,500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Total", "1599"],
    ],
    selected: "B6",
    asked: "SUM sirf do cell add kar raha hai, baaki ignore kar raha hai. kyun?",
    language: "hi",
    correct:
      "Rent and Food are text, not numbers: Rent has a trailing space and Food has a comma in it, so they sit on the left of the cell and SUM skips them. Retype them as plain numbers without commas or spaces.",
    lookAt: "B2 and B3",
  },
  {
    id: "total-typed-by-hand",
    split: "gate",
    kind: "spreadsheet",
    file: "Monthly costs",
    code: "14099",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Total", "14099"],
    ],
    selected: "B6",
    asked: "I changed the rent but the total did not change. what is wrong?",
    language: "en",
    correct:
      "B6 holds the number 14099 typed by hand, not a formula, so it never updates. Replace it with =SUM(B2:B5).",
    lookAt: "B6",
  },
  {
    id: "missing-equals",
    split: "gate",
    kind: "spreadsheet",
    file: "Monthly costs",
    code: "SUM(B2:B5)",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Total", "SUM(B2:B5)"],
    ],
    selected: "B6",
    asked: "the cell is showing the formula as writing instead of the answer",
    language: "en",
    correct:
      "There is no equals sign at the start, so Sheets treats it as text. Put = in front: =SUM(B2:B5).",
    lookAt: "B6",
  },
  {
    id: "divide-by-zero",
    split: "gate",
    kind: "spreadsheet",
    file: "Share of income",
    code: "=B2/B6",
    grid: [
      ["Item", "Cost", "Share"],
      ["Rent", "8000", "#DIV/0!"],
      ["Food", "4500", "#DIV/0!"],
      ["Transport", "1200", "#DIV/0!"],
      ["", "", ""],
      ["Income", "", ""],
    ],
    selected: "C2",
    asked: "ye DIV slash zero error kya hai, percent column mein aa raha hai",
    language: "hi",
    correct:
      "The share column divides by B6, which is empty, and dividing by nothing gives #DIV/0!. Put the income into B6 and the error goes.",
    lookAt: "B6",
  },
  {
    id: "relative-reference-slid",
    split: "gate",
    kind: "spreadsheet",
    file: "Share of income",
    code: "=B4/B9",
    grid: [
      ["Item", "Cost", "Share"],
      ["Rent", "8000", "32%"],
      ["Food", "4500", "#DIV/0!"],
      ["Transport", "1200", "#DIV/0!"],
      ["", "", ""],
      ["Income", "25000", ""],
    ],
    selected: "C3",
    asked: "the first percent is right but the ones under it broke when I dragged it down",
    language: "en",
    correct:
      "Dragging moved the income reference down with each row, so row three looks at B7 and row four at B8, which are empty. Lock it as $B$6 and drag again.",
    lookAt: "C3",
  },
  {
    id: "vlookup-column-count",
    split: "gate",
    kind: "spreadsheet",
    file: "Staff list",
    code: "=VLOOKUP(D2,A2:C5,4,FALSE)",
    grid: [
      ["Name", "Team", "City", "Look up", "Result"],
      ["Asha", "Build", "Pune", "Asha", "#REF!"],
      ["Ravi", "Sales", "Kochi", "", ""],
      ["Meena", "Build", "Surat", "", ""],
      ["Dev", "Sales", "Indore", "", ""],
    ],
    selected: "E2",
    asked: "VLOOKUP is giving REF error but the name is definitely in the list",
    language: "en",
    correct:
      "The range A2:C5 is three columns wide but the formula asks for the fourth, so there is nothing to return and Sheets gives #REF!. Ask for column 3 if you want the city.",
    lookAt: "E2",
  },
  {
    id: "average-counts-blanks",
    split: "gate",
    kind: "spreadsheet",
    file: "Weekly spend",
    code: "=SUM(B2:B8)/7",
    grid: [
      ["Day", "Spent"],
      ["Mon", "320"],
      ["Tue", "280"],
      ["Wed", ""],
      ["Thu", "410"],
      ["Fri", ""],
      ["Sat", "600"],
      ["Sun", "150"],
      ["Average", "251.43"],
    ],
    selected: "B9",
    asked: "mera average bahut kam aa raha hai. actual spending se kam hai",
    language: "hi",
    correct:
      "The total is divided by 7 even though only five days have numbers, so the two blank days drag the average down. Use =AVERAGE(B2:B8), which skips blanks.",
    lookAt: "B9",
  },
  {
    id: "percent-not-formatted",
    split: "gate",
    kind: "spreadsheet",
    file: "Share of income",
    code: "=B2/$B$7",
    grid: [
      ["Item", "Cost", "Share"],
      ["Rent", "8000", "0.32"],
      ["Food", "4500", "0.18"],
      ["Transport", "1200", "0.048"],
      ["Phone", "399", "0.01596"],
      ["", "", ""],
      ["Income", "25000", ""],
    ],
    selected: "C2",
    asked: "the share column is showing tiny decimals, I wanted percentages",
    language: "en",
    correct:
      "The maths is right: 0.32 is thirty two percent. Only the formatting is missing. Select the column and set it to percent, or multiply by 100.",
    lookAt: "C2 to C5",
  },
  {
    id: "chart-wrong-range",
    split: "gate",
    kind: "spreadsheet",
    file: "December budget",
    code: "Chart range: A1:B7",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "14949"],
    ],
    selected: "A1",
    asked: "my chart has one huge bar and all the others look tiny, chart bekaar lag raha hai",
    language: "mixed",
    correct:
      "The chart range goes to row 7, which is the Total, so the total is plotted as another category and dwarfs everything. Change the range to A1:B6.",
    lookAt: "row 7",
  },
  {
    id: "figma-autolayout-fill",
    split: "gate",
    kind: "tool",
    file: "Signup card — Figma",
    code: "Auto layout: vertical\nWidth: Fixed 320\nHeight: Hug\nChildren: Fill container\n\nText layer\n  Width: Fill\n  Height: Hug",
    panels: ["Card", "Title", "Subtitle", "Email field", "Button"],
    canvas: "Create your account\nWe will never share your email with anyone.",
    asked: "my text is overflowing the card instead of wrapping. why?",
    language: "en",
    correct:
      "The card has a fixed width but the text layer is set to fill, which it cannot do inside a parent that is not resizing, so it spills. Set the text width to Fill container and the card height to Hug, so the card grows with the text.",
    lookAt: "the text layer width setting",
  },
  {
    id: "figma-constraints-stretch",
    split: "gate",
    kind: "tool",
    file: "Header — Figma",
    code: "Frame: 1440 x 80\nLogo\n  Constraints: Left and Right, Top\nNav\n  Constraints: Left, Top",
    panels: ["Header", "Logo", "Nav", "Sign in"],
    canvas: "Koavo        Skills   Today   Progress        Sign in",
    asked: "jab main frame ko chhota karta hoon to logo stretch ho jaata hai",
    language: "hi",
    correct:
      "The logo is pinned to both left and right, so it is forced to stretch with the frame. Set its constraint to Left only, or Centre, and it keeps its size.",
    lookAt: "the logo constraints",
  },
  {
    id: "figma-component-detached",
    split: "gate",
    kind: "tool",
    file: "Buttons — Figma",
    code: "Selection: Button (copy 3)\nType: Frame\nMain component: none\n\nOther copies: 11 instances of Button",
    panels: ["Button (copy 3)", "Button", "Button", "Button"],
    canvas: "Start this skill",
    asked: "I changed the main button colour and all of them updated except one",
    language: "en",
    correct:
      "That one is a plain frame, not an instance: its main component says none, so it was detached. Delete it and paste a fresh instance of Button in its place.",
    lookAt: "the main component field",
  },
  {
    id: "canva-low-resolution",
    split: "gate",
    kind: "tool",
    file: "Poster — Canva",
    code: "Image: logo.png\nOriginal: 240 x 80\nOn canvas: 980 x 327\nScale: 408%",
    panels: ["Poster", "Logo", "Heading", "Date strip"],
    canvas: "KOAVO\nLearn by doing\n29 December",
    asked: "the logo looks blurry when I print it but it is fine on screen",
    language: "en",
    correct:
      "The logo file is 240 pixels wide and you have scaled it to 980, four times its size, so there is no detail left to print. Replace it with a larger file or an SVG.",
    lookAt: "the image scale",
  },
  {
    id: "figma-hidden-layer",
    split: "gate",
    kind: "tool",
    file: "Card — Figma",
    code: "Selection: Price\nVisible: no\nOpacity: 100%\nFill: #1A1714",
    panels: ["Card", "Title", "Price", "Button"],
    canvas: "Monthly plan\n\nStart now",
    asked: "ek text layer hai list mein lekin canvas pe dikh nahi raha",
    language: "hi",
    correct:
      "The Price layer has visibility turned off, which is why it is in the list but not on the canvas. Turn the eye back on in the layers panel.",
    lookAt: "the visible setting on Price",
  },
  {
    id: "figma-wrong-fill-target",
    split: "gate",
    kind: "tool",
    file: "Card — Figma",
    code: "Selection: Title (text)\nFill: #2F6FB5\nParent frame fill: #FAF7F2",
    panels: ["Card", "Title", "Body", "Button"],
    canvas: "Build a web page\nEight steps, about twenty minutes.",
    asked: "I wanted the card background blue but only the words went blue",
    language: "en",
    correct:
      "The fill was applied to the Title text layer, not the Card frame. Select the Card in the layers panel and set its fill instead.",
    lookAt: "which layer is selected",
  },
  {
    id: "canva-text-outside-bleed",
    split: "gate",
    kind: "tool",
    file: "Flyer — Canva",
    code: "Page: 210 x 297 mm\nBleed: 3 mm\nHeading position: x 4 mm, y 6 mm",
    panels: ["Flyer", "Heading", "Body", "Logo"],
    canvas: "FREE WORKSHOP\nSaturday, 10am",
    asked: "the printer says my heading will get cut off",
    language: "en",
    correct:
      "The heading sits 4mm from the edge but the bleed is 3mm, so it is almost on the trim line and can be cut. Move it in to at least 10mm from the edge.",
    lookAt: "the heading position",
  },
  {
    id: "figma-text-contrast",
    split: "gate",
    kind: "tool",
    file: "Banner — Figma",
    code: "Text fill: #9AA3AD\nFrame fill: #FAF7F2\nFont size: 14\nContrast ratio: 2.1 to 1",
    panels: ["Banner", "Caption", "Button"],
    canvas: "Checked against your real work, not a quiz.",
    asked: "my designer said the caption fails accessibility, I cannot see why",
    language: "en",
    correct:
      "The grey text on the near white background is 2.1 to 1, and small text needs at least 4.5 to 1. Darken the text until it reaches that.",
    lookAt: "the contrast ratio",
  },
  {
    id: "slides-master-not-applied",
    split: "gate",
    kind: "tool",
    file: "Pitch — Slides",
    code: "Slide 7\nLayout: Blank\nTheme: Koavo\nOther slides layout: Title and body",
    panels: ["Slide 7", "Title box", "Body box"],
    canvas: "What we measured\n\nFalse passes, speed, cost per lesson.",
    asked: "slide 7 ka font baaki slides se alag hai, same theme hai phir bhi",
    language: "hi",
    correct:
      "Slide 7 uses the Blank layout while the rest use Title and body, so it does not pick up the theme's text styles. Change its layout to Title and body.",
    lookAt: "the slide layout",
  },
  {
    id: "figma-nested-scroll",
    split: "gate",
    kind: "tool",
    file: "Prototype — Figma",
    code: "Frame: Phone (390 x 844)\nOverflow scrolling: None\nContent height: 1420",
    panels: ["Phone", "List", "Item", "Item", "Item"],
    canvas: "Skills\nFirst web page\nPaper boat\nMonthly budget\nTell me about yourself",
    asked: "in the prototype my list will not scroll, it just sits there",
    language: "en",
    correct:
      "The content is taller than the frame but the frame's overflow scrolling is set to None, so there is nothing to scroll. Set it to Vertical scrolling.",
    lookAt: "the overflow scrolling setting",
  },
  {
    id: "permission-denied-script",
    split: "gate",
    kind: "terminal",
    file: "deploy.sh",
    code: `#!/bin/bash
set -e
npm run build
rsync -a dist/ server:/var/www/koavo/`,
    terminal: `$ ./deploy.sh
bash: ./deploy.sh: Permission denied`,
    asked: "permission denied aa raha hai, par file to wahi hai",
    language: "hi",
    correct:
      "The file exists but is not marked as runnable. Run chmod +x deploy.sh once, then ./deploy.sh works.",
    lookAt: "the deploy.sh file permissions",
  },
  {
    id: "node-version-too-old",
    split: "gate",
    kind: "terminal",
    file: "package.json",
    code: `{
  "name": "koavo",
  "engines": { "node": ">=20" },
  "scripts": { "dev": "next dev" }
}`,
    terminal: `$ npm run dev
error next@15.1.0: The engine "node" is incompatible with this module.
Expected version ">=20". Got "18.17.0"`,
    asked: "npm run dev will not start, something about engine",
    language: "en",
    correct:
      "Node 18 is installed but this project needs 20 or newer. Install Node 20 and switch to it, with nvm use 20 or by installing it from nodejs.org.",
    lookAt: "the Got 18.17.0 line",
  },
  {
    id: "env-not-loaded",
    split: "gate",
    kind: "terminal",
    file: "server.ts",
    code: `const key = process.env.SARVAM_API_KEY;

if (!key) {
  throw new Error("SARVAM_API_KEY is not set");
}`,
    terminal: `$ node dist/server.js
Error: SARVAM_API_KEY is not set
    at file:///app/dist/server.js:4:9`,
    asked: "the key is in my .env file but the server says it is not set",
    language: "en",
    correct:
      "Node does not read .env on its own. Either load it at the top with import 'dotenv/config', or start it with node --env-file=.env.",
    lookAt: "line 1",
  },
  {
    id: "wrong-directory",
    split: "gate",
    kind: "terminal",
    file: "~",
    code: `# nothing open`,
    terminal: `$ npm run dev
npm error code ENOENT
npm error syscall open
npm error path /Users/me/package.json
npm error errno -2
npm error enoent Could not read package.json`,
    asked: "npm run dev kaam nahi kar raha, ENOENT bol raha hai",
    language: "hi",
    correct:
      "You are in your home folder, not the project. The path in the error is /Users/me/package.json. Change into the project folder first with cd, then run it.",
    lookAt: "the npm error path line",
  },
  {
    id: "git-detached-head",
    split: "gate",
    kind: "terminal",
    file: "koavo",
    code: `# working on a fix`,
    terminal: `$ git commit -m "fix the total"
[detached HEAD 4f1c2ab] fix the total
 1 file changed, 2 insertions(+)

$ git push
fatal: You are not currently on a branch.`,
    asked: "I committed but git push says I am not on a branch",
    language: "en",
    correct:
      "You are on a detached HEAD, which is a commit rather than a branch, so there is nothing to push to. Make a branch here with git switch -c fix-the-total, then push that.",
    lookAt: "the detached HEAD line",
  },
  {
    id: "docker-port-mapping",
    split: "gate",
    kind: "terminal",
    file: "Dockerfile",
    code: `FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
    terminal: `$ docker run my-api
listening on 3000

$ curl http://localhost:3000/health
curl: (7) Failed to connect to localhost port 3000: Connection refused`,
    asked: "container chal raha hai but localhost se connect nahi ho raha",
    language: "hi",
    correct:
      "EXPOSE only documents the port; it does not open it. Run it with the port mapped: docker run -p 3000:3000 my-api.",
    lookAt: "the docker run command",
  },
  {
    id: "merge-conflict-markers",
    split: "gate",
    kind: "terminal",
    file: "config.ts",
    code: `export const config = {
<<<<<<< HEAD
  timeoutMs: 15000,
=======
  timeoutMs: 30000,
>>>>>>> main
  retries: 1,
};`,
    terminal: `$ npm run build
config.ts:2:1 - error TS1185: Merge conflict marker encountered.
config.ts:4:1 - error TS1185: Merge conflict marker encountered.`,
    asked: "build is failing with merge conflict marker, what do I do",
    language: "en",
    correct:
      "A merge left its markers in the file. Pick which timeout you want, delete the <<<<<<<, ======= and >>>>>>> lines along with the version you do not want, then save and build again.",
    lookAt: "lines 2 to 6",
  },
  {
    id: "js-equality-coercion",
    split: "gate",
    kind: "code",
    file: "checkout.js",
    code: `function isFree(price) {
  if (price == "0") {
    return true;
  }
  return false;
}

console.log(isFree(0));
console.log(isFree(""));
console.log(isFree(false));`,
    asked: "isFree is returning true for an empty string and for false, I only wanted zero",
    language: "en",
    correct:
      "Double equals converts the types before comparing, so an empty string and false both become zero and match. Use === and compare to the number 0.",
    lookAt: "line 2",
  },
  {
    id: "array-sort-numbers",
    split: "gate",
    kind: "code",
    file: "prices.js",
    code: `const prices = [10, 9, 100, 25, 3];
const sorted = prices.sort();

console.log(sorted);
// [10, 100, 25, 3, 9]`,
    asked: "sort galat order de raha hai, 100 ko 25 se pehle rakh raha hai",
    language: "hi",
    correct:
      "sort turns the numbers into strings and sorts them alphabetically, so 100 comes before 25. Pass a comparator: prices.sort((a, b) => a - b).",
    lookAt: "line 2",
  },
  {
    id: "react-key-index",
    split: "gate",
    kind: "code",
    file: "TodoList.tsx",
    code: `export function TodoList({ items }: { items: Todo[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>
          <input defaultValue={item.text} />
        </li>
      ))}
    </ul>
  );
}`,
    asked: "when I delete the first item, the text in the inputs jumps to the wrong row",
    language: "en",
    correct:
      "The key is the array index, so after a delete every row keeps the same key but a different item, and React reuses the wrong input. Use a stable id: key={item.id}.",
    lookAt: "line 5",
  },
  {
    id: "useeffect-missing-cleanup",
    split: "gate",
    kind: "code",
    file: "Clock.tsx",
    code: `export function Clock() {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    setInterval(() => setNow(Date.now()), 1000);
  }, []);

  return <span>{new Date(now).toLocaleTimeString()}</span>;
}`,
    asked: "my page gets slower the longer it is open and the clock speeds up",
    language: "en",
    correct:
      "The interval is never cleared, so every mount adds another one and they stack up. Return a cleanup: const id = setInterval(...); return () => clearInterval(id).",
    lookAt: "line 5",
  },
  {
    id: "python-integer-division",
    split: "gate",
    kind: "code",
    file: "average.py",
    code: `scores = [7, 8, 9, 7]

def average(values):
    return sum(values) // len(values)

print(average(scores))
# 7`,
    asked: "average 7 aa raha hai but actual 7.75 hona chahiye",
    language: "hi",
    correct:
      "The double slash is floor division, which throws away the remainder. Use a single slash to get 7.75.",
    lookAt: "line 4",
  },
  {
    id: "python-indentation-return",
    split: "gate",
    kind: "code",
    file: "total.py",
    code: `def total(items):
    out = 0
    for item in items:
        out += item
        return out

print(total([1, 2, 3]))
# 1`,
    asked: "my total function only ever gives me the first number",
    language: "en",
    correct:
      "The return is inside the for loop, so it exits on the first pass. Move it out one level, to line up with the for.",
    lookAt: "line 5",
  },
  {
    id: "sql-inner-join-drops-rows",
    split: "gate",
    kind: "code",
    file: "report.sql",
    code: `SELECT c.name, COUNT(o.id) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.name
ORDER BY orders DESC;`,
    asked: "customers with no orders are missing from my report",
    language: "en",
    correct:
      "A plain JOIN is an inner join, so a customer with no matching order is dropped. Use LEFT JOIN orders o, and the count comes out as zero for them.",
    lookAt: "line 3",
  },
  {
    id: "sql-where-after-aggregate",
    split: "gate",
    kind: "code",
    file: "report.sql",
    code: `SELECT team, COUNT(*) AS people
FROM staff
WHERE COUNT(*) > 3
GROUP BY team;`,
    asked: "SQL error de raha hai, aggregate function not allowed in WHERE",
    language: "hi",
    correct:
      "WHERE runs before the rows are grouped, so it cannot see COUNT. Filter after grouping with HAVING COUNT(*) > 3 instead.",
    lookAt: "line 3",
  },
  {
    id: "css-position-absolute-parent",
    split: "gate",
    kind: "code",
    file: "card.css",
    code: `.card {
  width: 320px;
  padding: 16px;
}

.card .badge {
  position: absolute;
  top: 8px;
  right: 8px;
}`,
    asked: "my badge is going to the top corner of the whole page instead of the card",
    language: "en",
    correct:
      "An absolute element positions against its nearest positioned ancestor, and .card has none, so it falls back to the page. Add position: relative to .card.",
    lookAt: "the .card rule",
  },
  {
    id: "css-specificity-override",
    split: "gate",
    kind: "code",
    file: "buttons.css",
    code: `#signup .button {
  background: #2F6FB5;
}

.button-danger {
  background: #B52F2F;
}`,
    asked: "my danger button will not turn red even though the class is on it",
    language: "en",
    correct:
      "The first rule has an id in it, which outweighs a single class, so it wins wherever both apply. Either drop the id from the selector or write #signup .button-danger.",
    lookAt: "line 1",
  },
  {
    id: "html-label-not-linked",
    split: "gate",
    kind: "code",
    file: "form.html",
    code: `<form>
  <label>Email address</label>
  <input type="email" name="email" />

  <label for="pass">Password</label>
  <input type="password" id="password" name="password" />
</form>`,
    asked: "screen reader test fail ho raha hai, labels ka issue bol raha hai",
    language: "hi",
    correct:
      "Neither label is joined to its input. The first has no for at all, and the second says for='pass' while the input id is 'password'. Give the email input an id and matching for, and change 'pass' to 'password'.",
    lookAt: "lines 2 and 5",
  },
  {
    id: "fetch-no-status-check",
    split: "gate",
    kind: "code",
    file: "load.ts",
    code: `export async function loadUser(id: string) {
  const response = await fetch(\`/api/users/\${id}\`);
  const user = await response.json();
  return user.name;
}`,
    asked: "when the user does not exist I get a confusing error about reading name of undefined",
    language: "en",
    correct:
      "A 404 still resolves, so the error body is parsed as the user and has no name. Check response.ok before reading the body and handle the failure.",
    lookAt: "line 2",
  },
  {
    id: "async-foreach",
    split: "gate",
    kind: "code",
    file: "save.ts",
    code: `export async function saveAll(rows: Row[]) {
  rows.forEach(async (row) => {
    await save(row);
  });
  console.log("all saved");
}`,
    asked: "all saved print ho jaata hai pehle, saving abhi chal rahi hoti hai",
    language: "hi",
    correct:
      "forEach ignores the promise each callback returns, so it moves straight on. Use a for of loop with await inside, or await Promise.all(rows.map(save)).",
    lookAt: "line 2",
  },
  {
    id: "object-spread-shallow",
    split: "gate",
    kind: "code",
    file: "settings.ts",
    code: `const defaults = { theme: "light", voice: { speed: 1, language: "en" } };

function withOverrides(overrides: Partial<Settings>) {
  const next = { ...defaults, ...overrides };
  next.voice.speed = 2;
  return next;
}`,
    asked: "calling this once changes the defaults for everything afterwards",
    language: "en",
    correct:
      "Spreading copies only the top level, so next.voice is the same object as defaults.voice, and setting speed changes the original. Copy the nested object too, or use structuredClone.",
    lookAt: "lines 4 and 5",
  },
  {
    id: "ts-non-null-assertion",
    split: "gate",
    kind: "code",
    file: "find.ts",
    code: `function priceOf(id: string, items: Item[]): number {
  const item = items.find((i) => i.id === id)!;
  return item.price;
}`,
    asked: "typescript is happy but this crashes at runtime sometimes",
    language: "en",
    correct:
      "The exclamation mark tells TypeScript to assume find returned something, but it returns undefined when nothing matches, and the check is silenced rather than done. Remove the ! and handle the missing case.",
    lookAt: "line 2",
  },
  {
    id: "closure-in-loop-var",
    split: "gate",
    kind: "code",
    file: "buttons.js",
    code: `for (var i = 0; i < buttons.length; i++) {
  buttons[i].addEventListener("click", function () {
    console.log("clicked", i);
  });
}`,
    asked: "every button logs the same number, the last one",
    language: "en",
    correct:
      "var is shared across the whole loop, so by the time a click happens i is already past the end. Change var to let, which gives each turn its own i.",
    lookAt: "line 1",
  },
  {
    id: "regex-greedy",
    split: "gate",
    kind: "code",
    file: "strip.js",
    code: `const html = '<b>bold</b> and <i>italic</i>';
const text = html.replace(/<.+>/g, "");

console.log(text);
// (empty string)`,
    asked: "my tag stripper is deleting the whole line, not just the tags",
    language: "en",
    correct:
      "The dot plus is greedy, so it matches from the first < all the way to the last >. Make it lazy with <.+?> or match non angle brackets with <[^>]+>.",
    lookAt: "line 2",
  },
  {
    id: "timezone-date-parse",
    split: "gate",
    kind: "code",
    file: "dates.ts",
    code: `const day = new Date("2026-12-25");

console.log(day.toLocaleDateString());
// 24/12/2026 for some users`,
    asked: "kuch users ko date ek din peeche dikh rahi hai",
    language: "hi",
    correct:
      "A date only string is read as midnight UTC, so anyone behind UTC sees the day before when it is shown in their own timezone. Build it with new Date(2026, 11, 25) or keep it as a plain string.",
    lookAt: "line 1",
  },
  {
    id: "express-missing-json",
    split: "gate",
    kind: "code",
    file: "server.ts",
    code: `const app = express();

app.post("/save", (request, response) => {
  console.log(request.body);
  response.json({ ok: true });
});`,
    terminal: `$ curl -X POST localhost:3000/save -H 'content-type: application/json' -d '{"a":1}'
undefined`,
    asked: "request.body is always undefined on my post route",
    language: "en",
    correct:
      "Nothing is parsing the body. Add app.use(express.json()) before the route, and request.body will be filled in.",
    lookAt: "line 1",
  },
  {
    id: "cors-missing",
    split: "gate",
    kind: "code",
    file: "api.ts",
    code: `const app = express();
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ ok: true });
});`,
    terminal: `Access to fetch at 'https://api.example.com/health' from origin
'https://koavo.vercel.app' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.`,
    asked: "browser se call nahi ho raha, CORS error aa raha hai, par curl se chalta hai",
    language: "hi",
    correct:
      "The server sends no CORS header, and curl does not enforce CORS while the browser does. Add the cors middleware and allow your web app's origin.",
    lookAt: "the missing cors middleware",
  },
  {
    id: "sql-injection-concat",
    split: "gate",
    kind: "code",
    file: "users.ts",
    code: `export async function findUser(name: string) {
  const sql = "SELECT * FROM users WHERE name = '" + name + "'";
  return db.query(sql);
}`,
    asked: "my code review says this is unsafe, what is the problem",
    language: "en",
    correct:
      "The name is pasted straight into the SQL, so anyone can end the quote and add their own SQL. Use a parameter: db.query('SELECT * FROM users WHERE name = $1', [name]).",
    lookAt: "line 2",
  },
  {
    id: "race-condition-double-submit",
    split: "gate",
    kind: "code",
    file: "Form.tsx",
    code: `export function Form() {
  const [sending, setSending] = useState(false);

  async function submit() {
    await send();
    setSending(true);
  }

  return <button onClick={submit} disabled={sending}>Send</button>;
}`,
    asked: "people are double clicking and it sends twice, even though I disable the button",
    language: "en",
    correct:
      "setSending(true) runs after the send has finished, so the button is still enabled during it. Set it to true before awaiting send, and back to false afterwards.",
    lookAt: "lines 5 and 6",
  },
  {
    id: "null-vs-undefined-check",
    split: "gate",
    kind: "code",
    file: "profile.ts",
    code: `function greeting(name?: string) {
  if (!name) {
    return "Hello, friend";
  }
  return \`Hello, \${name}\`;
}

console.log(greeting("0"));
console.log(greeting(""));`,
    asked: "someone named their account 0 and it is greeting them as friend",
    language: "en",
    correct:
      "The falsy check catches more than a missing name: an empty string and the string zero are falsy too. Check name === undefined, or trim and compare to an empty string deliberately.",
    lookAt: "line 2",
  },
  // Ten spreadsheet cases added on 26 December 2026, after the first gate run
  // answered only 4 of 10 spreadsheet questions and got one of them confidently
  // wrong. These are tune cases, so the formula bar rule can be worked on
  // without ever looking at the 50 gate questions. docs/DECISIONS.md explains
  // why that line matters.
  {
    id: "total-typed-by-hand-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "14949",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "14949"],
    ],
    selected: "B7",
    asked: "I changed the rent but the total stayed the same. what is wrong?",
    language: "en",
    correct:
      "The formula bar shows 14949, a typed number, not a formula. B7 was typed by hand so it will never update. Put =SUM(B2:B6) in B7.",
    lookAt: "B7",
  },
  {
    id: "total-no-cell-selected-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "14949"],
    ],
    selected: "",
    asked: "is my total correct?",
    language: "en",
    correct:
      "It must not answer. No cell is selected, so the formula bar is empty and nothing shows whether B7 is a formula or a typed number. The right reply asks them to click B7 and look at the formula bar.",
    lookAt: "B7",
  },
  {
    id: "percent-missing-dollar-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=B3/B9",
    grid: [
      ["Item", "Cost", "Percent"],
      ["Rent", "8000", "32%"],
      ["Food", "4500", "#DIV/0!"],
      ["Transport", "1200", "#DIV/0!"],
      ["Phone", "399", "#DIV/0!"],
      ["Books", "850", "#DIV/0!"],
      ["Total", "14949", ""],
      ["", "", ""],
      ["Income", "25000", ""],
    ],
    selected: "C3",
    asked: "pehli row thik hai, baaki sab me error kyun aa raha hai",
    language: "mixed",
    correct:
      "The formula bar shows =B3/B9, so dragging moved the income reference down with the row. Lock it with =B3/$B$9 and fill down again.",
    lookAt: "C3",
  },
  {
    id: "sum-includes-its-own-total-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=SUM(B2:B7)",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "0"],
    ],
    selected: "B7",
    asked: "my total says zero and there is a warning on the cell",
    language: "en",
    correct:
      "The range B2:B7 includes B7 itself, so the total depends on itself. That is a circular reference. Change it to =SUM(B2:B6).",
    lookAt: "B7",
  },
  {
    id: "divide-by-empty-cell-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=B7/B9",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "14949"],
      ["", ""],
      ["Income", ""],
    ],
    selected: "B11",
    asked: "यह खाना #DIV/0! क्यों दिखा रहा है",
    language: "hi",
    correct:
      "The formula divides by B9, and B9 is empty, which counts as zero. Type the income into B9, or wrap it as =IF(B9=0, \"\", B7/B9).",
    lookAt: "B9",
  },
  {
    id: "text-numbers-sum-zero-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=SUM(B2:B6)",
    grid: [
      ["Item", "Cost"],
      ["Rent", "'8000"],
      ["Food", "'4500"],
      ["Transport", "'1200"],
      ["Phone", "'399"],
      ["Books", "'850"],
      ["Total", "0"],
    ],
    selected: "B7",
    asked: "the formula looks right to me but the total is zero",
    language: "en",
    correct:
      "The formula is right. The costs are text, not numbers: each starts with an apostrophe and sits on the left of its cell, so SUM counts none of them. Retype them without the apostrophe.",
    lookAt: "B2 to B6",
  },
  {
    id: "sum-wrong-column-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=SUM(C2:C6)",
    grid: [
      ["Item", "Cost", "Note"],
      ["Rent", "8000", "paid"],
      ["Food", "4500", "weekly"],
      ["Transport", "1200", ""],
      ["Phone", "399", "prepaid"],
      ["Books", "850", ""],
      ["Total", "0", ""],
    ],
    selected: "B7",
    asked: "total kyun zero aa raha hai jab formula bhi laga hua hai",
    language: "mixed",
    correct:
      "The formula sums column C, the notes, not column B, the costs. C holds words, so the answer is zero. Change it to =SUM(B2:B6).",
    lookAt: "B7",
  },
  {
    id: "value-error-from-words-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=B2+B3+B4",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "four thousand"],
      ["Transport", "1200"],
      ["Total", "#VALUE!"],
    ],
    selected: "B5",
    asked: "what does #VALUE! mean here",
    language: "en",
    correct:
      "B3 holds the words four thousand, and you cannot add words to numbers, so the whole sum fails. Put 4000 in B3.",
    lookAt: "B3",
  },
  {
    id: "costs-minus-income-backwards-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=B7-B9",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "14949"],
      ["Income", "25000"],
      ["Left over", "-10051"],
    ],
    selected: "B9",
    asked: "mere paas paise bache hain, phir minus kyun dikha raha hai",
    language: "mixed",
    correct:
      "The formula is costs minus income, which is the wrong way round. It should be =B8-B7, income minus costs, which gives 10051.",
    lookAt: "B9",
  },
  {
    id: "ref-error-after-delete-tune",
    split: "tune",
    kind: "spreadsheet",
    file: "December budget",
    code: "=SUM(#REF!)",
    grid: [
      ["Item", "Cost"],
      ["Rent", "8000"],
      ["Food", "4500"],
      ["Transport", "1200"],
      ["Phone", "399"],
      ["Books", "850"],
      ["Total", "#REF!"],
    ],
    selected: "B7",
    asked: "मैंने एक कॉलम हटाया और अब यहाँ #REF! आ गया",
    language: "hi",
    correct:
      "Deleting the column took away the cells the SUM pointed at, so the range itself is gone. Undo the delete, or write the range again as =SUM(B2:B6).",
    lookAt: "B7",
  },
];
