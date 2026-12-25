# Languages

Koavo speaks eleven languages. This file records, honestly, which of that text
a native speaker has actually read.

**Nothing here has been checked by a native speaker yet.** Every line below was
written by Claude. That is fine for a hackathon build and it is not fine for
shipping to learners, so it is written down rather than glossed over.

## Interface text

Source: `packages/shared/src/interface-text.ts`

| Language | Written | Checked by a native speaker | Where it shows |
|---|---|---|---|
| English | yes | not needed | everywhere |
| Hindi, हिन्दी | yes | **no** | header, footer, home page |
| Tamil, தமிழ் | yes | **no** | header, footer, home page |

Pages not yet translated, which show English whatever the language is set to:
Skills, Skill, Today, Progress, Work with me, Learn anything, Results, How it
works, Privacy, Terms, Contact, Sign in. English is shown rather than a blank
or a key, because English a learner can read beats a gap they cannot.

Two tests in `packages/shared/src/interface-text.test.ts` fail the build if a
key is missing from a language, or if a Hindi or Tamil line has been left as
the English one, which is how a forgotten translation usually hides.

## Lesson text

Source: `content/lessons/*.json`, English. Other languages come from Mayura at
build time and are stored, so a correction plays as audio with no wait.

| Lesson | English | Hindi | Tamil | Other eight |
|---|---|---|---|---|
| Your first web page | yes | **not generated** | **not generated** | **not generated** |
| A paper boat | yes | **not generated** | **not generated** | **not generated** |
| A monthly budget | yes | **not generated** | **not generated** | **not generated** |
| Tell me about yourself | yes | **not generated** | **not generated** | **not generated** |

Translating and recording all four lessons into Hindi costs about ₹65 of
Sarvam credit, so it waits for a decision rather than being spent quietly.
`scripts/build-translations.ts` and `scripts/build-audio.ts` both print an
estimate first when given `--estimate`.

Until a lesson has text in a language, the language picker shows it dimmed with
"not written in this language yet", rather than selecting it and quietly
speaking English.

## What a native speaker needs to check

1. **Is it natural, or translated English?** Especially the spoken fixes. A fix
   is said out loud at the moment someone has got something wrong, so it has to
   sound like a person, not a manual.
2. **Is the technical word the one people actually use?** In Indian tech
   speech, English words are often kept. "File", "folder", "tag" and "formula"
   may be better left in English than translated, and the lesson text leans that
   way already. A native speaker should confirm.
3. **Is the register right?** Koavo should sound like a patient colleague, not
   a textbook and not a child's app.
4. **Does the script render correctly?** Anek covers every script here, but
   conjuncts and tall letters need looking at on a real phone, not only in a
   screenshot.

## Scripts and fonts

Anek, loaded per script so a page only downloads the one it needs:
`font-sans` for Latin, `font-devanagari` for Hindi, `font-tamil` for Tamil.
Indian scripts get `leading-relaxed` because their tall letters need the room.

Odia is `or-IN` for realtime speech to text and `od-IN` everywhere else. That
is Sarvam's inconsistency, not ours, and `packages/shared/src/languages.ts`
holds both codes so no call site has to remember it.
