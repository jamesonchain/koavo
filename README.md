# Koavo

**Koavo watches you work and helps you get it right.**

Pick a skill and start doing it for real. Koavo watches through your camera,
your screen, your code or your voice, and when a step is wrong it says what is
wrong and how to fix it, out loud, in your language.

AI can do it for you. Koavo teaches you to do it yourself.

Live: **https://koavo.vercel.app** · Said koh AH voh.

Built for the Sarvam Year End Hackathon, track "Learn a New Skill".

**Demo video:** https://youtu.be/KaSZmVovDF0

## What makes it different

Several things can already look at a screen and talk. Koavo is not trying to
win on that. It wins on four things, and each one is in the code:

- **A real lesson with fixed checks.** Every step has its checks written ahead
  of time, so the coach cannot talk itself into a pass. [`content/lessons/`](content/lessons/)
- **It will not do the work for you.** A question that makes you think, then
  where to look, then the fix, then a small example that is not the answer.
  [`packages/coach/src/machine.ts`](packages/coach/src/machine.ts)
- **It will not pass a step it cannot confirm.** If it cannot see your work it
  asks for a better angle, then says it cannot tell. That step is recorded as
  not confirmed, never as passed. [`packages/coach/src/decide.ts`](packages/coach/src/decide.ts)
- **It proves you can do it.** The last task is from memory, on something new,
  with no help at all. One hint and it does not count.
  [`apps/web/src/lib/record-progress.ts`](apps/web/src/lib/record-progress.ts)

## One engine, four ways to see your work

| Way | Fields | How a step is checked | Where |
|---|---|---|---|
| Code | Web pages, SQL and Python. | Real tests run in your browser. Exact, not an opinion. | [`adapters/html-tests.ts`](packages/coach/src/adapters/html-tests.ts), [`sql-tests.ts`](packages/coach/src/adapters/sql-tests.ts), [`python-tests.ts`](packages/coach/src/adapters/python-tests.ts) |
| Screen | Spreadsheets, design tools | You share one window. Clef checks a picture of it. | [`adapters/vision.ts`](packages/coach/src/adapters/vision.ts) |
| Camera | Craft, repair, handwriting | Clef checks a picture of the work. | [`lib/watcher.ts`](apps/web/src/lib/watcher.ts) |
| Voice | Interviews, speaking | Saaras writes it down. Prism checks each point. | [`adapters/voice.ts`](packages/coach/src/adapters/voice.ts) |

The engine itself has no network code in it at all. Every adapter hands it the
same shape, so the web app and the server cannot disagree about what a pass
means. A lint rule stops anyone importing a network client into that package.

## Where each Sarvam product is used

| Job | Product | File |
|---|---|---|
| Look at the work | Clef, `/v2/systemone` | [`packages/sarvam/src/decisions.ts`](packages/sarvam/src/decisions.ts) |
| Check a spoken point, screen a request | `sarvam-prism` | [`packages/sarvam/src/decisions.ts`](packages/sarvam/src/decisions.ts) |
| Listen, live and mixed language | Saaras `saaras:v4` | [`apps/api/src/routes/voice.ts`](apps/api/src/routes/voice.ts) |
| Speak | `bulbul:v4-flash` | [`packages/sarvam/src/speech.ts`](packages/sarvam/src/speech.ts) |
| Read a screen and answer | `gemma4` | [`apps/api/src/services/answer.ts`](apps/api/src/services/answer.ts) |
| The harder questions only | `deepseekv4.1-flash-1214` | [`apps/api/src/services/answer.ts`](apps/api/src/services/answer.ts) |
| Draft a new lesson, write a recap | `sarvam-105b` | [`apps/api/src/services/draft-lesson.ts`](apps/api/src/services/draft-lesson.ts) |
| Translate a lesson | Sarvam Translate `sarvam-translate:v1` | [`packages/sarvam/src/translate.ts`](packages/sarvam/src/translate.ts) |

Two lessons use no model at all. SQL and Python are judged by running the
code: a step passes when the code runs and returns what the step asked for,
in [`sql-tests.ts`](packages/coach/src/adapters/sql-tests.ts) and
[`python-tests.ts`](packages/coach/src/adapters/python-tests.ts). The engines
are SQLite through sql.js and CPython through Pyodide, both served from this
site and run in a Web Worker with no network, no storage and a five second
limit.

**The Sarvam key never reaches the browser.** Every call goes through our
server. The live listening socket is authorised with a single use ticket that
lasts sixty seconds. A lint rule fails the build if `apps/web` imports the
Sarvam client.

## Architecture

```
apps/web        Next.js on Vercel. Lessons are bundled, so the first step
                plays before the API has even woken up.
apps/api        Node, Express and ws on Railway. Live voice needs a socket
                that stays open, which a serverless function cannot do.
packages/coach  The state machine, the decision rule, the hint ladder and
                the four evidence adapters. Pure. No network, no timers.
packages/shared Zod schemas, the eleven languages, the 30 day plan, and the
                list of files we refuse to read.
packages/sarvam Typed clients, a rupee ledger and a replay mode.
content/        The lessons, as JSON the build itself validates.
eval/           Labelled samples, the runners, and the saved results.
```

```
  browser                      our server                 Sarvam
  ────────                     ──────────                 ──────
  camera / screen ──frame────► /coach/check ────────────► Clef
  microphone ─────PCM────────► /voice (ws) ─────────────► Saaras
  question + frame ──────────► /work/ask ──────────────► Gemma 4
                                   │                      DeepSeek
                                   └──answer + frame────► Clef (checks it)
  code ──► runs in the browser. Never sent anywhere.
```

A frame is checked and dropped. It is never written to a disk, a log or the
database.

## Setup on a clean machine

Node 20 or newer.

```bash
git clone https://github.com/jamesonchain/koavo
cd koavo
npm install
cp .env.example .env
npm run dev
```

That is the whole setup. `npm run dev` builds the shared packages, copies the
SQL and Python engines into `apps/web/public/runtimes`, loads `.env`, and
starts both apps:

```
API   http://localhost:8080/health
Web   http://localhost:3000
```

**A Sarvam key is not needed to run it.** `.env.example` sets
`SARVAM_MODE=replay`, which serves saved real responses from
`packages/sarvam/fixtures`, so the whole app runs with no key and spends
nothing. Put a key in `SARVAM_API_KEY` and set `SARVAM_MODE=live` only when you
want real calls.

Tested from a clean clone on 29 December 2026.

The tests need no key either:

```bash
npm test --workspaces         # unit tests, no key and no network
npx playwright test           # a full lesson in a real browser, fake camera
npm run lint
```

Production refuses to start in replay mode, so a saved response can never be
served to a real learner.

## Results

Measured, and published weak numbers included, at **[/results](https://koavo.vercel.app/results)**.

**Answering questions about your own screen.** 50 questions, run live on 25
December, then graded. Median 1.42 seconds, ₹0.74 for the whole run.

**35 right, 4 wrong, 11 not sure.**

| Kind | Asked | Right | Wrong | Said it was not sure |
|---|---|---|---|---|
| Code | 23 | 17 | 3 | 3 |
| Terminal | 7 | 6 | 0 | 1 |
| Design tool | 10 | 9 | 0 | 1 |
| Spreadsheet | 10 | 3 | 1 | 6 |

**4 confident wrong answers out of 50 is 8 percent. The bar was 5 percent or
less, so this misses it.** A wrong answer said plainly is worse than no answer,
and this is the number to fix before the promise on the front page gets any
wider. The 11 not sure are answers Koavo refused to stand behind; they are not
counted as wrong, because saying so is the behaviour we want, and not as right
either.

How it was graded: first pass by an AI, the wrong ones checked by James. The
thirty five marked right were not read by a person, so that number is the
weaker of the two. The full sheet, with every question and answer, is in
[`eval/results/answers-2026-12-25-07-34.md`](eval/results/answers-2026-12-25-07-34.md).

**Limits we know about.** Spreadsheets are the weak kind, and the page says so
rather than hiding it: 3 right out of 10, with 6 of them declined. Of the four
wrong answers, one is a total that had been typed by hand and looked correct in
a picture, because a picture cannot show whether a cell holds a number or a
formula. The other three are code: a loose equality comparison, a fetch with no
status check, and a label not linked to its input. All four findings, and why we
are deliberately not retuning the thresholds to make them go away, are written
up in [`docs/DECISIONS.md`](docs/DECISIONS.md).

**Checked against the deployed site on 28 December.** The browser tests run
against production, not only a local build, which is the only way to know a
judge sees what the tests see:

```
KOAVO_E2E_URL=https://koavo.vercel.app npx playwright test
```

32 of 32 passed on a laptop and on a phone sized screen, signed out, including
the whole eight step web page lesson start to finish. A further six run with
every call to the API blocked, and the web page lesson still teaches, because
its checks are real tests in your own browser and need no server.

Three bugs found by hand on a laptop with a real key were fixed and then
confirmed on the live site:

| Bug | What it does now |
|---|---|
| The recap invented a fix that was never given | With no trusted answer it returns nothing at all, and makes no model call |
| "Why does my total show NaN" got the spreadsheet reply on a code editor | The formula bar rule fires only when a spreadsheet is really on screen |
| Answers took 6 to 7 seconds | First spoken word at about 2.8 seconds, median |

One live answer during that check is worth reporting against us. Asked whether
a hand typed total was correct, the model said yes with full confidence, and it
was wrong. Clef scored the screen as contradicting the answer at 0.58, so Koavo
said it was not sure instead of saying it out loud. That is the guard working,
and it is also an answer we did not get right.

## How fast an answer is

Measured on 14 real questions on 28 December 2026, to the first spoken word.

| Stage | Before | After |
|---|---|---|
| The model reads the screen and answers | 1.33s | 1.33s |
| Clef checks the answer against the picture | 0.41s | 0.41s, and free |
| Bulbul speaks | 1.86s | 1.13s |
| A second round trip just for the speech | about 0.3s | gone |
| **To the first spoken word, median** | **about 4.3s** | **about 2.8s** |

The check was not cut to get there. Clef now runs beside Bulbul instead of
before it, only the first sentence is voiced before playback starts, and the
word "why" no longer routes a question to the slow reasoning model. p95 is
still 8.0s, because the model's own latency varies by a factor of five between
identical requests. Written up in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## What is proven, and what is beta

| | State | Why |
|---|---|---|
| Your first web page | **proven** | Every step checked by real tests on the real page, and the whole eight step lesson walked by an automated browser run |
| Work with me | **measured, misses its bar** | 50 questions: 35 right, 4 wrong, 11 not sure. First pass by an AI, the wrong ones checked by James |
| SQL basics | **proven** | Every step checked by running the query against real SQLite, and the whole six step lesson walked by an automated browser run |
| Python basics | **proven** | Every step checked by running the code through real Python, and the whole six step lesson walked by an automated browser run |
| A paper boat | beta | Runs end to end, but the camera check has no labelled photos yet |
| A monthly budget | **measured, misses its bar** | 49 sheets we rendered and labelled. On the 25 held back as a gate set, 3 of 13 wrong sheets were passed as right: 23 percent against a 5 percent bar. Every right sheet passed |
| Tell me about yourself | **measured, misses its bar** | 50 answers we wrote and labelled. On the 25 held back as a gate set, 2 of 15 wrong answers were passed as right: 13 percent against a 5 percent bar. Every right answer passed |
| Learn anything | beta | A lesson written by a model and never tried on a learner |

Every beta thing says so on its own page, with that reason, not just a badge.

## What we test next

Not run yet. None of it is counted in any number above.

- **Can it see your work through a camera?** The paper boat needs labelled
  photos of a real fold, and those have not been taken. The runner refuses to
  produce numbers without them rather than invent any, and `/results` says so
  instead of showing a figure. The budget sheet has been measured, but on
  spreadsheet views we rendered ourselves, not on photographs of anyone's real
  sheet, so it says nothing about how a phone camera copes with a screen.
- **Whether a stranger can use it.** Six people, three on a laptop and three on
  a phone, finishing a lesson with no help from us. Planned, not done. Every
  number above comes from automated runs and from the person who built it, so
  none of it is evidence that it works for somebody else.
- **Reading all fifty answers by hand.** An AI graded them and James checked
  the four it called wrong. The thirty five marked right were not read by a
  person.
- **Ten full runs in a row on the live site**, to know it is solid rather than
  lucky.

## What is not built yet

- The API is set up in the Railway dashboard, not from a file in this repo, so
  a fresh clone deploys only after you set the variables listed above.
- Google sign in. Everything works as a guest, kept in your own browser.
- Hindi is rewritten by hand for two lessons and machine translated for the
  other two. No native speaker has read any of it, which the site says on the
  language picker and [`docs/LANGUAGES.md`](docs/LANGUAGES.md) sets out in full.
  Tamil is interface text only.
- Teach on Koavo, and the handwriting skill, both of which wait on gates.
- The demo video.

## Privacy, briefly

Camera and screen frames are checked and dropped. Screen sharing asks for one
window, never your whole screen. A connected folder is read only, and
`.env`, keys, credentials and anything in `.gitignore` are never opened
([`packages/shared/src/file-safety.ts`](packages/shared/src/file-safety.ts)).
Koavo cannot click, type or change anything on your computer. The full version
is at [/privacy](https://koavo.vercel.app/privacy).

## Prior work

My [SkillSwap Backend](https://github.com/jamesonchain) started my interest in
people teaching each other skills. No code from it is used here. Koavo is
written from scratch.
