# AUX KORD design floor

The rules this project builds and checks against. They exist because the previous
page read as machine-made: a label above every heading, tracked capitals, one
coloured word in the headline, meta strings glued with dots, and pages that
opened on decoration instead of the job.

Adapted for this project from Hallmark (MIT, Nutlope) and Pristine (Apache 2.0,
maddhruv). The wording and the checker are ours; the thinking is theirs.

Run `bun design/check.mjs revamp.html`. The build fails on any FAIL.

## The floor

1. **Tokens only.** Every colour and every font comes from a token declared in
   `:root`. No colour literal anywhere else, including shadows, gradients and
   borders.
2. **No pure black or white.** Tint the base and the surface.
3. **No em dashes or en dashes in copy.** Comma, colon, full stop, parentheses.
4. **No middle dots.** Never glue metadata with `·`. Use separate elements or a
   comma.
5. **No arrows in link text.** No `→`, `↗`, `›` used as part of a label.
6. **No eyebrow.** Nothing small and tracked sits above a heading.
7. **No tracked capitals.** No `text-transform: uppercase`, no letter-spacing
   above `0.02em`, on labels, tags, nav or captions. Sentence case.
8. **No decorative status dots.** A state is a word.
9. **Roman headings.** No `em` or `i` inside a heading, no coloured word inside
   a headline. Emphasis is weight, size or space.
10. **One job per screen.** Each view answers one thing a person came to do.
11. **Hero fits.** At 1280 by 800 the headline, one sentence and the primary
    action are all visible without scrolling. Headline under 8 words, sentence
    under 14.
12. **No invented facts.** Numbers, quotes and names come from the live site or
    are labelled as sample.
13. **Every control has eight states** where it applies: rest, hover, focus,
    active, selected, disabled, busy, error. At minimum focus and active.
14. **Focus is visible and instant.** `:focus-visible` with a 3px outline and
    offset, never removed.
15. **Reduced motion is honoured.** Every animation has a
    `prefers-reduced-motion: reduce` fallback.
16. **Animation moves `transform` and `opacity` only.** Never `width`, `height`,
    `top` or `left`. Never `transition: all`.
17. **No horizontal overflow.** `overflow-x: clip` on `html` and `body`. Never
    size a box with `100vw`.
18. **Content survives scripting off** on marketing surfaces. In the app shell
    the first screen is readable without JavaScript and says what needs it.
19. **Forms are honest.** A form that reaches no server says so next to the
    button, in plain words, before it is pressed.
20. **One container, one primary button, one radius per nesting level.**

## The craft bar (Pristine)

* Type scale with real contrast between steps, body at 16px or more, measure
  capped near 68 characters.
* Spacing on a 4px rhythm; sections breathing more than their contents.
* Contrast at least 4.5:1 for body, 3:1 for large text and controls.
* Hit areas at least 44px where a finger is likely.
* Empty, loading and error states designed, not left to chance.
* The page looks at home at 1440, 768 and 390.
* Motion is short, purposeful and interruptible.
