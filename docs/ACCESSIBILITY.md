# Accessibility

What has been done, what has been measured, and what has not.

## Contrast, measured

Every text colour is computed against what is actually behind it, composited
through any transparency, by `scripts/contrast-sweep.mjs`. It walks every page
at laptop and phone width and reports anything under AA, which wants 4.5 to 1
for normal text and 3 to 1 for large. A swatch table is not enough: six strings
once sat at **4.47** because a faded chalk colour was laid over a board panel,
and each colour on its own passed.

Against the board, which is near black:

| Colour | On board | On board soft | On board edge |
|---|---|---|---|
| `chalk` | 15.44 | 13.51 | 9.45 |
| `chalk-dim` | 9.97 | 8.72 | 6.10 |
| `code` yellow | 11.85 | 10.37 | 7.25 |
| `screen` blue | 9.64 | 8.43 | 5.90 |
| `camera` pink | 9.09 | 7.95 | 5.56 |
| `pass` green | 10.40 | 9.10 | 6.36 |
| `again` amber | 10.55 | 9.23 | 6.45 |

State panels, where small labels sit: `pass` on `pass-soft` is **7.58**, `again`
on `again-soft` is **7.34**, and chalk on either is 10.75 or better.

The sheet of paper: `ink` on paper is **17.55**, `ink-soft` **9.46**, and paper
on the board **17.45**.

The board was deep green until the last change. Every ratio above improved when
it went near black, and green is now kept for one job only, which is telling you
something is correct.

**Borders.** `board-edge` groups panels decoratively and nothing is understood
only by seeing it. A form control's edge is different, because its boundary is
how you know it is a field.

**Not measured.** The sweep reads the state each page opens in, plus the home
page once its bug is fixed and the lesson coach on its first step. States that
need a camera, a shared screen or a live answer are not in it.

## Colour is never the only signal

A pass is green **and** a tick **and** the words "Checked and correct". A
correction is amber **and** an exclamation **and** the spoken fix. In the voice
coach each point carries a visually hidden "(met)", "(not there yet)" or "(not
checked yet)", so the state is read aloud rather than only seen.

## Keyboard

- A skip link is the first thing in the tab order and jumps to `#main`, which
  every page has.
- `:focus-visible` draws a two pixel chalk ring with an offset, thick enough to
  find on a bright phone screen outdoors.
- Every control is a real `button`, `a`, `input` or `label`. Nothing is a
  clickable `div`, so nothing needs a hand written key handler.

## Motion

`prefers-reduced-motion` cuts animations and transitions to effectively nothing,
sets `animation-iteration-count: 1` so a looping animation does not keep
looping very fast, and turns off smooth scrolling. The chalk marks, which are
the one place motion carries meaning, still arrive; they just do not draw
themselves.

## Language and screen readers

`DocumentLanguage` keeps `<html lang>` in step with the chosen language.
Without it a screen reader reads Hindi with an English voice, which is
unusable. Indian scripts get `line-height: 1.7`, because their tall letters
need the room.

## Captions

Everything the coach says is also on screen as text, always, not as an option.
The coach is usable with the sound off throughout.

## Not done

- **No screen reader has been run over it.** Nothing here has been tested with
  VoiceOver, TalkBack or NVDA. The markup is sound and that is not the same
  thing.
- **No keyboard only run through a whole lesson.** The code lesson is the one
  that most needs it, since it mixes an editor with a coach strip.
- **Not tested at 200% zoom**, nor with a browser minimum font size set.
- **The camera coach assumes you can see your own work.** A skill checked by
  looking at what you made is not usable by a blind learner, and no amount of
  markup changes that. The voice and code skills are.
