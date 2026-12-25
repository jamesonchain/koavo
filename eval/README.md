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
