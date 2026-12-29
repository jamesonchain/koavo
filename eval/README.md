# Eval

Real numbers for how well Koavo sees work. Nothing here is estimated: every
figure on the /results page comes from a run of this code over labelled photos.

## Where the photos live

Set `KOAVO_ASSETS` to the folder holding them. The capture studio at
`/studio/capture` writes this layout, so the names never have to be typed:

```
<lesson id>/<step number>-<step id>/<label>/<nn>-<split>.jpg
paper-boat/3-corners-down/right/01-tune.jpg
paper-boat/3-corners-down/one-corner/02-test.jpg
```

`label` is `right` for a correctly finished step, or the id of the mistake the
photo shows. `split` is `tune` or `test`: wording and thresholds may be changed
to fit `tune`, and `test` is only ever measured, so the numbers stay honest.

## Running it

```
KOAVO_ASSETS=../koavo-assets SARVAM_MODE=live npm run eval -w @koavo/eval
```

Live mode spends credits. Every answer is saved as a fixture, so a second run
over the same photos costs nothing.

## Skills with no photographs

Two lessons are measured without anyone photographing anything, because their
samples can be written or drawn exactly:

```
npm run build -w @koavo/eval
# 49 spreadsheet views, rendered into the same folder layout as photos
KOAVO_ASSETS=../koavo-assets node eval/dist/make-budget-screens.js
KOAVO_ASSETS=../koavo-assets SARVAM_MODE=live node eval/dist/run.js monthly-budget tune
KOAVO_ASSETS=../koavo-assets SARVAM_MODE=live node eval/dist/run.js monthly-budget test

# 50 written interview answers, judged from a transcript rather than an image
SARVAM_MODE=live node eval/dist/run-voice.js tell-me-about-yourself tune
SARVAM_MODE=live node eval/dist/run-voice.js tell-me-about-yourself test
```

The samples live in `src/budget-sheets.ts` and `src/interview-answers.ts`, each
labelled in the file before it is ever run. **We wrote and rendered them
ourselves.** They say whether the checker can tell a finished step from a
listed mistake. They say nothing about how real learners do, and `/results`
says so too.

The tune half chose the wording of the checks. The gate half was run once and
only measured. Neither skill cleared the bar, and neither the thresholds nor
the samples were changed to make it. Both keep their Beta badge.
