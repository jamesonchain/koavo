/**
 * Gate 1B. Asks every question in the test set, with its screenshot, through
 * the real answer path, and writes the replies out for grading by hand.
 *
 * It cannot mark its own homework: whether an answer is right is a judgement,
 * and a person makes it. What this does is produce the answers, the check
 * scores and the timings, in a file that is easy to grade.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { askAboutScreen, spokenForm } from "../../apps/api/src/services/answer.ts";
import { cases } from "./cases.ts";

const screens = new URL("./screens/", import.meta.url).pathname;
const outDir = new URL("../results/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });

/**
 * node run.ts            every case
 * node run.ts gate       only the gate set, which tuning never looked at
 * node run.ts tune       only the ten used to choose the check wording
 * node run.ts <case-id>  one case
 */
const only = process.argv[2];
const chosen =
  only === undefined
    ? cases
    : only === "gate" || only === "tune"
      ? cases.filter((c) => c.split === only)
      : cases.filter((c) => c.id === only);

if (chosen.length === 0) {
  console.error(`Nothing matches "${only}". Give gate, tune, or a case id.`);
  process.exit(1);
}
console.log(`${chosen.length} questions to ask.\n`);

interface Row {
  id: string;
  split: string;
  kind: string;
  language: string;
  asked: string;
  correct: string;
  expectedLookAt: string;
  said: string;
  lookAt: string;
  confidence: number;
  grounded: number;
  contradicted: number;
  trustworthy: boolean;
  model: string;
  seconds: number;
  /** Filled in by hand: right, wrong, or unsure. */
  grade: string;
}

const rows: Row[] = [];
let rupees = 0;

for (const testCase of chosen) {
  const bytes = await readFile(`${screens}${testCase.id}.png`);
  const frame = `data:image/png;base64,${bytes.toString("base64")}`;

  const result = await askAboutScreen({
    question: testCase.asked,
    frame,
    history: [],
    context: "",
    files: [],
    style: "tell",
    languageId: testCase.language === "hi" ? "hi" : "en",
  });
  rupees += result.rupees;

  rows.push({
    id: testCase.id,
    split: testCase.split,
    kind: testCase.kind,
    language: testCase.language,
    asked: testCase.asked,
    correct: testCase.correct,
    expectedLookAt: testCase.lookAt,
    said: spokenForm(result),
    lookAt: result.answer.lookAt,
    confidence: result.answer.confidence,
    grounded: Number(result.grounded.toFixed(3)),
    contradicted: Number(result.contradicted.toFixed(3)),
    trustworthy: result.trustworthy,
    model: result.model,
    seconds: Number((result.milliseconds / 1000).toFixed(2)),
    grade: "",
  });

  console.log(`\n--- ${testCase.id} (${testCase.language}, ${result.model}, ${(result.milliseconds / 1000).toFixed(1)}s)`);
  console.log(`asked:  ${testCase.asked}`);
  console.log(`said:   ${spokenForm(result).replace(/\n/g, " ")}`);
  console.log(`look:   ${result.answer.lookAt}  (expected ${testCase.lookAt})`);
  console.log(`checks: grounded ${result.grounded.toFixed(2)}, contradicted ${result.contradicted.toFixed(2)}, trusted ${result.trustworthy}`);
}

const times = rows.map((r) => r.seconds).sort((a, b) => a - b);
const median = times[Math.floor(times.length / 2)] ?? 0;
console.log(`\n${rows.length} questions, median ${median.toFixed(2)}s, ${rupees.toFixed(3)} rupees`);
console.log(`confidently wrong is what matters: grade the file by hand.`);

const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
await writeFile(`${outDir}answers-${stamp}.json`, `${JSON.stringify({ at: new Date().toISOString(), rows }, null, 2)}\n`);

// A plain file to grade in, one block per question.
const sheet = rows
  .map(
    (r) =>
      `## ${r.id}  [${r.language}, ${r.kind}]\nasked:    ${r.asked}\nexpected: ${r.correct}\n` +
      `said:     ${r.said}\nlook at:  ${r.lookAt}  (expected ${r.expectedLookAt})\n` +
      `trusted:  ${r.trustworthy}  grounded ${r.grounded}  contradicted ${r.contradicted}\n` +
      `grade:    [ ] right   [ ] wrong   [ ] unsure\n`,
  )
  .join("\n");
await writeFile(`${outDir}answers-${stamp}.md`, `# Answers to grade\n\n${sheet}`);
console.log(`\nwrote eval/results/answers-${stamp}.md to grade by hand`);
