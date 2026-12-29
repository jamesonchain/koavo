# Languages

Koavo speaks eleven languages. This file records, honestly, which of that text
a native speaker has actually read.

**Nothing here has been checked by a native speaker yet.** The interface text
was written by Claude. The Hindi for the two lessons we lead with was machine
translated and then rewritten by hand, line by line, also by Claude. The other
two lessons are machine translation as it came. None of it has been read by a
person who speaks Hindi as their own language. That is fine for a hackathon
build and it is not fine for shipping to learners, so it is written down rather
than glossed over, and the site says the same on the language picker.

## Interface text

Source: `packages/shared/src/interface-text.ts`

| Language | Written | Checked by a native speaker | Where it shows |
|---|---|---|---|
| English | yes | not needed | everywhere |
| Hindi, हिन्दी | yes, all of it | **no** | every page but Privacy and Terms |
| Tamil, தமிழ் | part of it | **no** | nowhere, see below |
| The other eight | no | not yet | nowhere |

Translated on 29 December 2026: the header, the footer, Skills, the skill
pages, Work with me, Results, How it works, Today, Progress, Learn anything,
the lesson chrome and the finish screen. Written by Claude, in the same
register as the lesson text, keeping the words a Hindi speaking developer
actually says: हेडिंग, not शीर्षक. Nobody who speaks Hindi has read it.

Privacy and Terms stay in English on purpose. They are the two pages where a
wrong word is a wrong promise, and we have no Hindi speaker to check them.

**A language is used only when it covers everything.** Tamil covers the pages
it was written for and not the ones added since, so a Tamil learner now gets
English pages and a one line note saying so, rather than a Tamil menu over an
English page. The Tamil that exists is kept in the file and switches back on
by itself the moment it is finished. `uiCoverage` in
`packages/shared/src/interface-text.ts` is what decides this.

Falling back whole rather than key by key is the point: a page half in one
language reads worse than a page in English, and it hides how much is missing.

Four tests in `packages/shared/src/interface-text.test.ts` fail the build if
Hindi is missing a key, if a Hindi line has been left as the English one, or if
an unfinished language is used instead of falling back.

## Lesson text

Source: `content/lessons/*.json`, English. Other languages come from Sarvam
Translate at build time and are stored, so a correction plays with no wait.

Written and recorded are two different things, so they are two columns.

| Lesson | English text | English voice | Hindi text | Hindi voice | Tamil | Other eight |
|---|---|---|---|---|---|---|
| Your first web page | yes | yes | rewritten by hand | yes | **no** | **no** |
| SQL basics | yes | yes | rewritten by hand | yes | **no** | **no** |
| Python basics | yes | yes | rewritten by hand | yes | **no** | **no** |
| A paper boat | yes | yes | rewritten by hand | yes | **no** | **no** |
| A monthly budget | yes | yes | machine only | **no** | **no** | **no** |
| Tell me about yourself | yes | yes | machine only | **no** | **no** | **no** |

Done on 26 December 2026: 267 English clips for ₹39.48, and 280 Hindi lines
translated for ₹40.84.

Done on 28 December 2026: the 162 Hindi lines of the two lessons we lead with
were rewritten by hand, checked by translating them back to English, and then
recorded.

Done on 29 December 2026: SQL basics and Python basics were translated into
Hindi for ₹18.16, every one of their 119 lines was rewritten by hand, the
rewrite was checked by translating it back to English for ₹20.23, and both
lessons were recorded in English and Hindi for ₹37.13. The round trip caught
twenty lines whose meaning had moved. Four of those became tests in
`scripts/check-hindi-words.test.ts`: छप heard as छिप, hidden; गिनाने heard as
गाने, singing; नेम heard as नियम, a rule; and डेस्क heard as a desk rather than
`desc`.

**The other two lessons are deliberately not recorded in Hindi.** They are
machine translation nobody has read, and recording those would mean paying to
say the wrong thing in a confident voice.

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

### What the machine Hindi got wrong, and what was done about it

These were counted from the files, not guessed. All three are now fixed in the
two lessons we lead with, and all three are still there in the other two.

1. **The paper boat called the paper four different things.** चादर in 2 lines,
   शीट in 4, कागज in 11 and कागज़ in 4. चादर is a bedsheet. It is कागज़
   throughout now.
2. **`h1` was written two ways in the web page lesson**, as `h1` in 4 lines and
   एच1 in 2, so Bulbul would have said the same tag two ways inside one lesson.
   It is एच1 throughout now, which is what Bulbul reads correctly aloud.
3. **Technical terms were translated rather than kept.** शीर्षक for heading and
   अनुच्छेद for paragraph are correct Hindi and are not what a Hindi speaking
   developer says. They are हेडिंग and पैराग्राफ now. This is the known cost of
   `formal` mode, which is the only mode Sarvam Translate accepts. See
   DECISIONS.md.

Two more were only found by reading the Hindi itself, and both would have been
heard as nonsense:

4. **A quote mark was called a कोट, which is a coat.** Six lines told the
   learner that "a coat is open and has not been closed, put on a closing
   coat". They say कोटेशन मार्क now.
5. **सीधा was carrying "flat", and it also means upright.** One view hint said
   "hold the triangle standing up, do not put it सीधा on the table", which
   contradicts itself out loud. Flat is सपाट now, and सीधा is left only in the
   two lines that really do mean straight up.

`scripts/check-hindi-words.test.ts` fails the build if either of those last two
words comes back. It runs in CI with `npm test`.

### Translating it back was a weak check, and the numbers say so

Every one of the 162 lines was translated back to English with Sarvam Translate
and read beside the original. It found problem 4 and nothing else. What it
mostly produced was noise: of the roughly 30 lines whose round trip looked
wrong, 2 were really wrong and the other 28 were the back translation
hallucinating on short imperative Hindi. "यह आखिरी कदम था। बहुत बढ़िया।",
which is a plain "that was the last step, well done", came back as "that was
the final straw, I'm going to take you to court". "अंगूठे को मोड़ के ऊपर
दबाकर चलाइए", "press your thumb along the fold", came back as "roll the ball
by making contact with the side of the pocket".

So the honest reading is that a round trip tells you a line is worth looking
at, and nothing more. Every fix above was made after reading the Hindi itself.
Nothing was changed on the back translation's word alone, because doing that
would have made the Hindi worse in 28 places. The full sheet is
`docs/review/koavo-hi-back-translation.csv`, rebuilt with:

```
node --experimental-strip-types scripts/back-translate.ts --language hi
```

None of this replaces a native speaker. It is what could be done without one.

### What a Hindi learner still reads in English

The spoken coaching is Hindi: the step line, every fix, every hint and the
slower explanation, both heard and shown on screen. As of 29 December the
pages around it are Hindi too, and so are the coach's own buttons and the check
list. What is left in English:

- **Privacy and Terms**, deliberately, as above.
- **The needs list on a skill page** is translated, but a lesson's own `needs`
  text in `content/lessons/*.json` is still the English source: the Hindi lives
  in the interface dictionary beside it, so adding a lesson means adding both.
- **Sign in and Contact**, which are small pages with nothing to teach.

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
