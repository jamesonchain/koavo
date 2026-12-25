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
