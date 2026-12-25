/**
 * The first real call. Asks Sarvam Prism one yes or no question, prints the
 * probability, the tokens and the rupees, and saves the answer as a replay
 * fixture so every later test runs free.
 *
 *   SARVAM_MODE=live node --experimental-strip-types scripts/smoke-decisions.ts
 */
import { decide, getLedger, sarvamConfig } from "@koavo/sarvam";
import type { MemoryLedger } from "@koavo/sarvam";

const config = sarvamConfig();
console.log(`mode: ${config.mode}, cap: ${config.dailyRupeeCap} rupees`);

const result = await decide({
  model: "sarvam-prism",
  state: "A learner was asked to write a heading in HTML and typed: <h1>My name is Asha</h1>",
  questions: {
    heading_present: {
      type: "noul",
      instructions: "Does this HTML contain a level one heading element with text inside it?",
    },
    closed: {
      type: "noul",
      instructions: "Is every opened tag in this HTML closed?",
    },
  },
  purpose: "smoke test",
});

console.log(JSON.stringify(result.value.answers, null, 2));
console.log(
  `tokens in: ${result.usage.inputTokens}, rupees: ${result.rupees.toFixed(6)}, ` +
    `ms: ${result.milliseconds}, from replay: ${result.fromReplay}`,
);

const ledger = getLedger() as MemoryLedger;
console.log(`spent today: ${(await ledger.spentToday()).toFixed(6)} rupees`);
