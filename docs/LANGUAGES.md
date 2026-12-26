# Languages

Koavo speaks eleven languages. This file records, honestly, which of that text
a native speaker has actually read.

**Nothing here has been checked by a native speaker yet.** The interface text
was written by Claude and the lesson text by Sarvam Translate. That is fine for
a hackathon build and it is not fine for shipping to learners, so it is written
down rather than glossed over.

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

Source: `content/lessons/*.json`, English. Other languages come from Sarvam
Translate at build time and are stored, so a correction plays with no wait.

Written and recorded are two different things, so they are two columns.

| Lesson | English text | English voice | Hindi text | Hindi voice | Tamil | Other eight |
|---|---|---|---|---|---|---|
| Your first web page | yes | yes | yes | **no** | **no** | **no** |
| A paper boat | yes | yes | yes | **no** | **no** | **no** |
| A monthly budget | yes | yes | yes | **no** | **no** | **no** |
| Tell me about yourself | yes | yes | yes | **no** | **no** | **no** |

Done on 26 December 2026: 267 English clips for ₹39.48, and 280 Hindi lines
translated for ₹40.84.

**Hindi is deliberately not recorded yet.** Recording it costs about ₹42, and
recording sentences nobody has read would mean paying to say the wrong thing in
a confident voice. It waits on the review below.

Until a lesson has text in a language, the language picker shows it dimmed with
"not written in this language yet". Where the text exists but the voice does
not, it is marked "text only", because a learner who picks Hindi expecting to
be spoken to and gets silence has been misled.

## The Hindi review

`docs/review/koavo-hi-review.csv` is the file to send. 280 rows, one per spoken
line: the lesson, the step, what the line is for, the English, the machine's
Hindi, and two empty columns for a correction and a note. It opens in Google
Sheets or Excel, and it has a byte order mark so Devanagari survives Excel on
Windows. Rebuild it with:

```
node --experimental-strip-types scripts/review-sheet.ts --language hi
```

### Three problems already visible without being a Hindi speaker

These are counted from the files, not guessed, and they are the sort of thing
that is cheap to fix before recording and expensive after.

1. **The paper boat calls the paper four different things.** चादर in 2 lines,
   शीट in 4, कागज in 11 and कागज़ in 4. चादर is a bedsheet. One lesson should
   use one word for the thing in the learner's hands.
2. **`h1` is written two ways in the web page lesson**, as `h1` in 4 lines and
   एच1 in 2. Bulbul will say those differently, so the same tag would be
   pronounced two ways inside one lesson.
3. **Technical terms were translated rather than kept.** शीर्षक for heading and
   अनुच्छेद for paragraph are correct Hindi and are not what a Hindi speaking
   developer says. This is the known cost of `formal` mode, which is the only
   mode Sarvam Translate accepts. See DECISIONS.md.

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
