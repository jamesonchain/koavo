/**
 * The answer test set. Each case is a real mistake with one known right
 * answer, so a reply can be graded rather than admired.
 *
 * `asked` is how a learner would really say it, including Hindi and mixed
 * speech, because that is how our first users talk.
 */
export interface AnswerCase {
  readonly id: string;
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
}

export const cases: readonly AnswerCase[] = [
  {
    id: "react-state-stale",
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
];
