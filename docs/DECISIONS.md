# Decisions

Where the live Sarvam docs disagree with the build prompt, or where the SDK
does not cover an endpoint, the reason is written here. The docs win.

## 25 December 2026

### The sarvamai package cannot send images to Clef, so we call the endpoint directly

`sarvamai@1.1.25` is the latest published version. Its `SystemOneRequest` type
has only `model`, `state` and `questions`. The docs say "In the JavaScript SDK,
put `images` directly in the request object", but that field is not in the type,
so TypeScript rejects it under our strict settings and we cannot confirm the
runtime passes it through.

Clef is useless to us without images, so `packages/sarvam/src/decisions.ts`
posts to `/v2/systemone` with `fetch`. Every other Sarvam API goes through the
package. Revisit when the field reaches the published types.

### Clef wants an array for a score question, not an object

The prompt did not say this. Clef returns `422` for a `score` whose `criteria`
is an object. Sarvam Prism allows 2 to 10 levels; Clef allows 1 to 10. Clef also
allows 1 to 255 choice options where Prism needs at least 2. Our zod schemas
follow Clef's rules, which are the stricter pair for `score` and the looser pair
for `choice`.

### Clef rejects unknown keys in a question

Any key other than `type`, `instructions` and `criteria` returns `422`,
including the misspelling `instruction`. `temperature` returns `422`.
This is why the question schemas are closed.

### Model names and prices in the prompt are correct

Checked against `GET https://api.sarvam.ai/v2/models` and the pricing page.
`gemma4` ₹35 in and ₹90 out, `deepseekv4.1-flash-1214` ₹14 and ₹55,
`clef` ₹20 in, `sarvam-prism` ₹4 in, `sarvam-105b` ₹10 and ₹25,
`qwen38-27b` ₹18 and ₹230, speech to text ₹0.49 a minute, Bulbul v4 Flash ₹2
per 1,000 characters, translate ₹2 per 1,000 characters. No change needed.

Note that `qwen38-27b` output is ₹230 per million, far above the others. It is
too expensive for the live answer path and is only worth testing as a judge.

### Some text to speech voices are not in the published types yet

The Odia and Malayalam voices, and the Telugu, Kannada and Tamil voices added in
December 2026, need `sarvamai` 1.1.26 for TypeScript. The latest published
version is 1.1.25, so those speaker names will not type check. We pick speakers
from the list the API accepts at runtime and keep them in one table.

### Sarvam Prism is weak at judging code, which is why code steps never use it

The first live call asked Prism whether every tag in `<h1>My name is Asha</h1>`
is closed. It answered 0.585, barely above a coin toss, on a question with an
obvious answer. Code steps are checked by real tests running in the browser.
No model judges code.

### Text to speech takes `language_code`, not `target_language_code`

The build prompt did not say which. The live endpoint and the package both use
`language_code`. The older name returns a type error and a 400.

### The v3 short speaker names return 400 on bulbul:v4-flash

`speaker: "ishita"` with `model: "bulbul:v4-flash"` fails with
`invalid_request_error`, exactly as the prompt warned. The 400 body lists every
speaker the model accepts, which is the only machine readable copy of that list:
the docs page renders the catalogue in a web component that cannot be read as
text. The list was captured on 25 December 2026 into
`packages/sarvam/src/voices.ts`, which picks an edtech, conversational or
narration persona for each of the 11 languages.

Tamil has no edtech persona, so it uses `meenakshi_ta_narration`.

### Reasoning models return empty content when max_tokens is small

`deepseekv4.1-flash-1214` and `sarvam-105b` both returned an empty `content`
with `max_tokens: 60`. The docs say reasoning tokens are billed as output
tokens, and they are also spent from the same budget, so a short cap leaves
nothing for the answer. At `max_tokens: 400` both answered correctly and
finished with `stop`.

This is why `chatJson` retries, and why no live answer path may set a small
token cap. `gemma4` answered correctly at 60 tokens, which is one more reason
it leads the Work with me path.

### Measured on 25 December 2026, first live run

Clef's speed and image cost are not published, so these are measured numbers,
not quotes. One small image with two yes or no questions: 396 ms and 320 input
tokens, which is ₹0.0064. A real 768 px photo will cost more, and the Gate 1 run
is what will say how much.

| API | Time | Cost |
| --- | --- | --- |
| Sarvam Prism, text, 2 questions | 1,026 ms | ₹0.00047 |
| Clef, 1 small image, 2 questions | 396 ms | ₹0.0064 |
| Bulbul v4 Flash, 42 Hindi characters | 1,713 ms | ₹0.084 |
| Saaras v4, 4 seconds of Hindi | 1,514 ms | ₹0.033 |
| Gemma 4, short answer | 438 ms | ₹0.0029 |
| DeepSeek V4.1 Flash 1214, short answer | 917 ms | ₹0.0039 |
| Sarvam 105B, short answer | 666 ms | ₹0.0023 |

Bulbul and Saaras are the slow pair at about 1.5 to 1.7 seconds each, which is
why every step line, fix and hint is spoken ahead of time and stored. Only a
live question pays that cost.

The round trip proves itself: a Hindi correction was spoken by Bulbul, fed
straight back into Saaras, and came back as the same sentence, character for
character.

## Tuning the answer check, 25 December 2026

Work with me asks Clef two questions about every answer before it is spoken.
The wording of those questions turned out to matter more than the thresholds.
Measured on the same ten questions each time.

| Wording of the second question | What happened |
| --- | --- |
| "Does the screen contradict this answer?" | Correct answers scored 0.42 to 0.49. A coin toss, so three good answers were blocked. |
| "Does this screen clearly show something that makes the answer wrong, such as the code already doing what the answer says to do?" | Worse. The example misled it: a screen showing `await` on another line made it think the fix was already applied. A correct answer scored 0.58. |
| "Is this answer factually wrong about what is on this screen?" | Correct answers scored 0.10 to 0.46, wrong ones above 0.9. This is the one in use. |

The first question, "Is this answer about what is really visible on this
screen?", worked from the start: 0.90 to 0.98 for good answers.

Thresholds now: grounded at or above 0.6, factually wrong at or below 0.5, and
the model's own confidence at or above 0.5. Any of those failing means the
coach says "I am not sure" and names what it would need, rather than guessing.

### These ten questions are the tune set, not the gate

Gate 1B asks for 60 questions, graded by hand. The ten in `eval/questions` were
used to choose the wording above, so they can no longer measure it: a set you
tuned on always flatters you. They are the tune half. The gate needs its own
questions, written separately and measured once.

What the ten show so far, which is a signal and not a result: eight answers
trusted and correct, none confidently wrong, median 1.7 seconds.

### The answer was in English when the question was in Hindi

A real defect, found by this run. The model was never told which language to
answer in, so it followed the screenshot, which was English. A learner who asks
in Hindi and is answered in English has been told their language did not count.

Fixed by `languageInstruction` in `packages/shared/src/answer-schema.ts`, which
also says to keep function names, commands and file names in English, because
that is how people really speak. Hindi answers now come back in Devanagari with
`push`, `fetch` and `npm` left alone.

### Models send null where the schema expected a missing key

`gemma4` returns `"needs": null` rather than leaving the key out. Zod's
`.default()` only fills in an absent key, so a perfectly good answer was thrown
away twice and the whole turn failed. Every optional field now accepts `null`
and turns it into an empty string.

`gemma4` also wraps its JSON in a markdown fence when not asked for JSON mode,
so `extractJson` pulls it out either way. `chatJson` now tells the model what
was wrong with its first try, rather than rolling the dice again.

## Prisma 7, not 8, and the connection string moved out of the schema

`npm i prisma@latest` installs Prisma 8, which replaced `prisma validate` and the
generator block with a contract model (`prisma contract emit`) and a different
schema syntax. The architecture in the build prompt names Prisma with ordinary
models and migrations, so this repo pins `prisma@7`.

Prisma 7 also no longer accepts `url = env("DATABASE_URL")` inside the schema.
The connection string now lives in `prisma.config.ts` at the repo root, which
reads it from `.env`. This is better for us anyway: the schema file holds no
secret at all, so it is safe to read, paste or publish. The generator is
`prisma-client` rather than the removed `prisma-client-js`.

Validated with `DATABASE_URL=postgresql://v:v@localhost:5432/v npx prisma validate`,
which needs no running database. No migration has been run, because there is no
Neon credential on this machine yet. A guest keeps progress in their own browser,
so Koavo runs with no database at all.

## Gate 1B, first run on the 50 question gate set

Run live on 25 December with the final check wording. 50 questions, median 1.42s,
₹0.743 in total. 39 of 50 were trusted and spoken; 11 were replaced with "I am
not sure", which is the safe failure.

Per kind, trusted out of asked:

| Kind | Asked | Trusted | Declined |
|---|---|---|---|
| Code | 23 | 20 | 3 |
| Terminal | 7 | 6 | 1 |
| Tool, such as Figma | 10 | 9 | 1 |
| Spreadsheet | 10 | 4 | 6 |

Two things this run showed, both worth acting on.

**Spreadsheets are the weak kind.** In every one of the six declines, `grounded`
was high, between 0.82 and 0.97, while `contradicted` landed between 0.57 and
0.65, just over the 0.5 line. So the answer was about the right screen and was
thrown away anyway. The check is too twitchy on a grid of numbers.

**One answer was confidently wrong.** `total-typed-by-hand` shows a total that
was typed rather than calculated. The reply said the total "has actually updated
correctly", and Clef scored it `contradicted` 0.267, so it was trusted and
spoken. A spreadsheet picture cannot show whether a cell holds a number or a
formula unless the formula bar is read, and the model did not read it. This is
the failure mode that matters most, and it is a spreadsheet one again.

**What is deliberately not being done about it.** The obvious move is to retune
the threshold until the six declines pass. That would be tuning on the gate set,
which would stop it being a gate and make every number here meaningless. The
tune set is the ten cases marked `split: "tune"`, and those are the only ones
the wording was ever chosen against.

So the honest options are to narrow what we promise, as the brief says, or to
write fresh spreadsheet cases into the tune set and tune against those. Either
way the 50 gate questions stay untouched.

On the evidence here, Work with me is strong on code, terminals and design tools,
and should say plainly that spreadsheets are weaker. `eval/results/answers-2026-12-25-07-34.md`
is the sheet, and "trusted" only means Koavo was willing to say it, not that it
was right.

**Graded 29 December.** 35 right, 4 wrong, 11 not sure, by an AI first with the
four wrong ones checked by James. The thirty five marked right were not read by
a person. Four confident wrong answers out of fifty is 8 percent against a bar
of 5, so the answer test does not pass, and the pages say so. Reading all fifty
by hand is the next thing that would make this number trustworthy.

## 26 December 2026: Sarvam Translate takes only `formal`

The prompt and our client both assumed `modern-colloquial`, because a coach
talks like a person. The live API disagrees:

```
400 Invalid mode ('modern-colloquial') provided for sarvam-translate:v1.
    Supported modes are: formal only.
```

Mayura does take the colloquial modes, so the choice was real rather than
forced. We put the same four lesson lines through both:

| English | Mayura, modern-colloquial | Sarvam Translate, formal |
|---|---|---|
| Add a heading with your name in it. Use the h1 tag. | अपने name के साथ एक heading add कीजिए। h1 tag use करो। | अपने नाम के साथ एक शीर्षक जोड़ें। एच1 टैग का उपयोग करें। |
| You opened a tag but never closed it. | आपने एक tag open किया, लेकिन close नहीं किया। | आपने एक टैग खोला लेकिन उसे कभी बंद नहीं किया। |
| Fold the A4 sheet in half, short edge to short edge. | A4 sheet को half में fold करो, short edge to short edge. | A4 शीट को बीच से आधा मोड़ें, छोटे किनारे को छोटे किनारे से मिलाएँ। |
| Hold the paper flatter and show me again. | Paper को flatter की तरह hold करो | कागज़ को और चपटा पकड़ो और मुझे फिर से दिखाओ। |

We kept Sarvam Translate, for three reasons.

1. **Mayura writes English words in Latin script.** Bulbul is given native
   script text, so "h1 tag use करो" is a pronunciation problem, not a
   translation. Sarvam Translate wrote एच1 टैग, which Bulbul can say.
2. **Mayura mistranslated one line in four.** "Hold the paper flatter" became
   "Paper को flatter की तरह hold करो", which reads as "hold the paper like
   flatter". On a camera lesson that line is the one that unsticks a learner.
3. **Mayura switched register inside two sentences**, कीजिए then करो. A coach
   that cannot keep one voice sounds like two people.

What we gave up is real. Formal mode writes शीर्षक for heading, where a Hindi
speaking developer would just say heading. For the code lesson that is stiffer
than it should be.

That is a job for a person, not a model, and it is why the Hindi text goes out
for review as a side by side file before any of it is recorded. The machine
gets it correct; a Hindi speaker makes it sound like someone you would learn
from.

The comparison cost about 1 rupee.

## 28 December 2026: an answer in under three seconds, with the check kept

Real answers on a laptop took 6.3 and 7.4 seconds against a target of under 3
to the first spoken word. Nothing in the code could say which part was slow, so
the first commit only added timing. The numbers, median of 14 real questions:

| Stage | Before | After |
|---|---|---|
| Model reads the screen and answers | 1.33s | 1.33s |
| Clef checks the answer | 0.41s | 0.41s, and free |
| Bulbul speaks | 1.86s | 1.13s |
| Second round trip for the speech | about 0.3s | gone |
| **To the first spoken word** | **about 4.3s, and 6s on a "why"** | **about 2.8s** |

Four things, in the order they mattered.

**1. "why" was going down the slowest path.** `needsCareful` sent any question
containing "why" to DeepSeek with reasoning on. "Why is this not working?" is
the commonest question anyone asks and is the brief's own demo question, so the
slow path was the normal path. We put both models on four real cases, two of
them "why" questions. Both answered all four correctly, Gemma was faster on
three, and DeepSeek's answers ran 15 to 60 percent longer, which makes Bulbul
slower too. The word bought nothing, so it is gone. What is left on that list
is about behaviour over time: race conditions, deadlocks, memory leaks,
threading, concurrency, architecture and refactors.

**2. Clef ran after the model, then Bulbul ran after Clef.** Clef now runs
beside Bulbul instead. The check is not skipped and not weakened: both start as
soon as the words exist, and if the check says no, the audio is thrown away
unheard and the learner is told we are not sure. Clef takes 0.41s and Bulbul
1.13s, so the check now costs nothing at all on the clock.

**3. The browser asked for the speech in a second request.** It arrives with the
answer now, so a whole round trip is gone.

**4. Bulbul's time scales with how much text it is given.** Only the first
sentence is voiced before playback starts. The rest is fetched while the first
sentence is still being heard, so its round trip is hidden behind sound. On one
real answer the first sentence was ready in 0.56s where the whole thing took
2.21s.

### What is still wrong

p95 is 8.0 seconds. The model's own time varies badly between identical
requests: one question took 1.06s and then 5.31s minutes later, same picture,
same words. That is Sarvam's latency, not ours, and we cannot fix it from here.
What we can do is say so: the page shows a clear "Looking at your screen" state
while it waits, and every stage's real time is printed under the answer.

We did not cut the Clef check, shrink the frame below 1280 px or shorten the
answers to chase the number. The first would make us confident and wrong, the
second would make small text unreadable, which is the whole job.
