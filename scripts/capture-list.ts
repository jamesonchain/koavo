/**
 * Prints exactly what has to be photographed, and what Gate 1 needs as a
 * minimum. Run it so nobody has to guess the list.
 */
import { readFileSync } from "node:fs";
import { parseLesson } from "@koavo/shared";

const ids = process.argv.slice(2);
const lessons = (ids.length > 0 ? ids : ["paper-boat", "monthly-budget"]).map((id) =>
  parseLesson(JSON.parse(readFileSync(new URL(`../content/lessons/${id}.json`, import.meta.url), "utf8"))),
);

const RIGHT = 6;
const MISTAKE = 2;

for (const lesson of lessons) {
  const shots = lesson.source === "camera" ? "photos" : "screenshots";
  const vary =
    lesson.source === "camera"
      ? "each a different light, table or angle"
      : "each a different window size, zoom or dark mode";
  let right = 0;
  let mistakes = 0;
  console.log(`\n## ${lesson.title}  (${lesson.steps.length} steps, ${shots})\n`);
  lesson.steps.forEach((step, index) => {
    const n = index + 1;
    console.log(`${n}. ${step.say}`);
    console.log(`   ${n}-${step.id}/right/            ${RIGHT} ${shots}, ${vary}`);
    right += RIGHT;
    for (const mistake of step.mistakes) {
      console.log(`   ${n}-${step.id}/${mistake.id}/`.padEnd(38) + `${MISTAKE}  ${mistake.looksLike}`);
      mistakes += MISTAKE;
    }
  });
  console.log(`\n   correct: ${right}, mistakes: ${mistakes}, total: ${right + mistakes}`);
}

console.log(`
Naming, which /studio/capture does for you:
  <lesson>/<step number>-<step id>/<label>/<nn>-tune.jpg
  <lesson>/<step number>-<step id>/<label>/<nn>-test.jpg
Alternate tune and test. Only the test half is ever reported.

Gate 1 needs at least 60 for the paper boat and 40 for the budget sheet.
The full list above is the ideal. The smallest honest set that clears Gate 1:
  paper boat:   6 photos of each of the 8 correct states      = 48
                2 photos of the 8 most likely mistakes        = 16   -> 64
  budget sheet: 4 screenshots of each of the 6 correct states = 24
                2 screenshots of 8 likely mistakes            = 16   -> 40
`);
