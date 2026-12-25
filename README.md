# Koavo

Koavo watches you work and helps you get it right.

Pick a skill and start doing it for real. Koavo watches through your camera,
your screen or your code, and when a step is wrong it says what is wrong and
how to fix it, out loud, in your language.

AI can do it for you. Koavo teaches you to do it yourself.

Live: https://koavo.vercel.app

Built for the Sarvam Year End Hackathon, track "Learn a New Skill".

> Day 1 of 5. What works today is listed under State of the build. Nothing in
> this README is aspirational: if it is not working, it says so.

## Where each Sarvam product is used

| What it does | Product | Where |
| --- | --- | --- |
| Looks at a photo or a screenshot and judges the step | Clef, `/v2/systemone` | [decisions.ts](packages/sarvam/src/decisions.ts), questions written in [vision.ts](packages/coach/src/adapters/vision.ts) |
| Understands short spoken commands | Sarvam Prism | [decisions.ts](packages/sarvam/src/decisions.ts) |
| Speaks every step, fix and hint | Bulbul v4 Flash | [speech.ts](packages/sarvam/src/speech.ts), voices in [voices.ts](packages/sarvam/src/voices.ts) |
| Hears the learner | Saaras v4 | [speech.ts](packages/sarvam/src/speech.ts) |
| Answers questions about the learner's own screen | Gemma 4, DeepSeek V4.1 Flash | [chat.ts](packages/sarvam/src/chat.ts) |
| Drafts new lessons | Sarvam 105B | [chat.ts](packages/sarvam/src/chat.ts) |

Every Sarvam call goes through [transport.ts](packages/sarvam/src/transport.ts),
which puts a time limit on it, checks the reply with zod, works out the cost in
rupees and records it. Nothing else in the repo may call Sarvam.

## How it is put together

```
apps/web       Next.js, the learner's screens              -> Vercel
apps/api       Express, the voice socket and the key       -> Render
packages/coach The engine: states, decision rule, adapters -> pure, no network
packages/sarvam Typed Sarvam clients, cost log, replay mode
packages/shared Schemas, languages, the product name
content/       Lessons as reviewed JSON
eval/          Labelled photos, the runner, saved results
```

The coach engine is pure TypeScript with no network code, so the same rules run
in the browser and on the server and can be tested without spending anything.
The lint rules enforce this.

**The Sarvam key never reaches the browser.** It lives only on the API, and a
lint rule stops `@koavo/sarvam` being imported from anything the browser runs.

## It will not pass a step it cannot confirm

This is the part worth reading. A step passes only when every check clears the
bar. Anything else leaves the step open: a poor view asks for a better angle, an
unclear reading asks once more and then says "I cannot tell from here" and lets
you decide. A step you confirm by hand is recorded as **not confirmed**, never
as passed, because we did not see it.

Code is never judged by a model. Real tests run against the page the learner
built, so any correct way of writing it passes.

## Setup

```bash
git clone https://github.com/jamesonchain/koavo.git
cd koavo
npm install
cp .env.example .env     # then put your Sarvam key in it
npm run dev:api          # http://localhost:8080/health
npm run dev:web          # http://localhost:3000
```

Local work and tests run in replay mode against saved real responses, so they
cost nothing and need no key. Set `SARVAM_MODE=live` only to record new ones.
Replay mode is refused in production.

## State of the build

Working and proven:

- The coach engine, the decision rule and the hint ladder, with 64 unit tests
- The web page lesson, step one, live: it passes correct work and refuses an
  empty or wrongly tagged heading, proven by 6 browser tests against the live site
- Every Sarvam API smoke tested, with measured time and cost in
  [DECISIONS.md](docs/DECISIONS.md)
- The capture studio, which lists every state a lesson needs photographed
- The Gate 1 runner, which refuses to report numbers without real photos
- CI: secret scan over the full history, types, lint, unit tests, browser tests

Not done yet:

- Gate 1 has not run. No photos have been taken, so there are no numbers, and
  none are invented. The list is `node --experimental-strip-types scripts/capture-list.ts`
- The API is not deployed. The Render blueprint is in `render.yaml`
- Spoken audio, the camera lesson, Work with me, the 30 day plan, Teach, and the
  results page are days 2 to 5

## Prior work

My SkillSwap Backend started my interest in people teaching each other skills.
No code from it is used here.
