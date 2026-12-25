# Accessibility

What has been done, what has been measured, and what has not.

## Contrast, measured

Every text colour was computed against every background it is actually used on,
not eyeballed. AA wants 4.5 to 1 for normal text.

The first measurement failed. `ink-faint`, which carries nearly all the small
print, came out at **4.43** on paper and **4.06** on the sunk background. The
three state colours were between 4.16 and 4.27 on their own soft backgrounds,
which is exactly where small labels sit. All five were darkened until they
cleared 4.5 on the worst background each is used on.

| Colour | Was | Now | On paper | On its soft background |
|---|---|---|---|---|
| `ink-faint` | `#7A7268` | `#726B61` | 4.92 | 4.51 |
| `chalk` | `#2F6FB5` | `#2C69AB` | 5.29 | 4.55 |
| `pass` | `#2E7D4F` | `#2B764B` | 5.18 | 4.62 |
| `again` | `#9A6212` | `#955F11` | 5.01 | 4.50 |

Unchanged and already passing: `ink` at 16.70, `ink-soft` at 9.00, and paper on
each of ink, pass, again and chalk, all 4.72 or better.

**Borders.** `paper-edge` is 1.27 to 1 and stays that way: it groups cards
decoratively, and nothing is understood only by seeing it. A form control's
edge is different, because its boundary is how you know it is a field, so
inputs, textareas and selects use `paper-line` at **3.01 to 1**.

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
