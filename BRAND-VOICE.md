# AUX KORD — brand voice and copy system

**Scope:** every visible word in the preview and the live app. The CSS theme cannot change text, so this document separates what was fixed in the preview from the exact source edits the live app needs.

---

## 1. The brand in one line

**AUX KORD is an independent music label and listening room from Oregon. Artists get paid on every play, keep their rights, and release through a desk built for the scene.**

Master descriptor:

> **Independent music from Oregon, on the record.**

Product promise (live home page, keep it):

> **Press it once. Play it everywhere.**

The descriptor does the positioning. The promise does the product. Do not blend them into one long sentence.

---

## 2. Canonical names

| Thing | Write it | Never write |
|---|---|---|
| The brand | **AUX KORD** | Aux Kord, AuxKord, AUXKORD, Aux Kord Music |
| The company | **DOTWAVE LLC** | Dotwave, DOTWAVE LLC., Dotwave Llc |
| The release product | **Release desk** (sentence case) | Release Desk, release desk |
| The vinyl series | **Press 26** in prose, **PRESS 26** on the label | Press26, press 26 |
| Distribution | **WAVE-DIST** | Wave Dist, WAVE DIST |
| The catalogue radio | **WAVE Radio** | Wave radio, WAVE-RADIO |
| Discovery mode | **Surfing** | surfing, Surf Mode |
| Saved releases | **Tides** | tides, Tide list |
| The DJ workspace | **Booth** | booth, The Booth |
| The artist code | **KORD** | DOT, Dot, dot code |
| Physical editions | **Pressings** | pressings, vinyls |
| People who upload | **Creators** | creators, artists (use “artist” for the act, “creator” for the account) |
| The account area | **You** | Profile (unless it is the profile settings screen) |

**Rule:** the wordmark is uppercase because it is a mark, not because the sentence is shouting. In running text, “AUX KORD” stays uppercase. Do not add “Music” to the name.

---

## 3. Voice

**Clear. Specific. Calm. On the artist’s side.**

- Write to one person. Use “you” for the reader and “we” only when AUX KORD is actually doing the thing.
- Prefer the concrete noun: “a 12-inch pressing,” not “a physical product.”
- Prefer the short verb: “Log in,” not “Authenticate.”
- Say what happens next. Every empty state and error gets an action.
- No hype adjectives. “Premium,” “revolutionary,” “unlock,” “supercharge” and “game-changing” are banned.
- No exclamation marks. The music can be loud; the interface does not need to be.
- No fake warmth. Do not say “We’re sad to see you go” when someone deletes a track.
- US spelling: **synthesized**, **color**, **center**, **license** (noun), **organize**.
- Dates: **December 8, 2026** in prose, **Dec 8, 2026** in a table or card.
- Time: **7 pm**, **8 pm** (lowercase, one space).
- Speed: **33⅓ RPM**, **45 RPM** (uppercase unit).
- Money: **$12**, **$0.004 per play**; do not round a per-play rate to “a fraction of a cent” when the exact number is available.
- Titles: **`Screen | AUX KORD`**, with a pipe. The home title is **`AUX KORD | Independent music from Oregon`**. Do not use commas, middle dots or em dashes as title separators.
- Body copy: no middle dots or em dashes as universal glue. Use a comma, a period, a line break or separate elements. (Physical record labels are the exception: `PRESS 26 · SIDE A` is a real label convention, not UI copy.)

Why these rules: Apple’s writing guidance asks for one consistent voice, plain words and language the audience already uses; GOV.UK’s UI guidance asks for short, direct copy that reduces cognitive load and avoids “please” and “thank you” as filler; NN/g distinguishes a constant voice from a contextual tone; Adobe Spectrum’s guidance says the same concept should not have multiple terms. Sources are listed at the end.

---

## 4. Product lexicon

### Release desk

The feature, not a place. Sentence case. “Open the Release desk” is the action; “The Release desk checks four fields” is the explanation.

- Do: “Open the Release desk.”
- Do: “The Release desk opens with your details filled in.”
- Don’t: “Open the Release Desk.” (over-capitalized)
- Don’t: “Go to the release desk.” (a desk is not a destination)

### Tides

A collection of releases, not a playlist. “Your Tides” is the saved shelf; “Tide report” is the weekly numbers.

- Do: “Three releases in your Tides.”
- Don’t: “Your tide list.”

### Surfing

The one-screen-at-a-time discovery mode. Always capitalized as a feature name. “Start Surfing” is the button; “Surf these” is a secondary action.

### Booth

The two-deck workspace. “The Booth” in a sentence; “Booth” as the nav label.

### KORD

The scannable artist code. Always uppercase. “Your KORD” is the code; “Copy KORD link” is the action.

### Pressings

Physical editions. “A pressing” is one record; “Pressings” is the collection. Do not call them “vinyls.”

### Creators

Accounts that upload. “Creator” for the account; “artist” for the act. Do not use them interchangeably in the same sentence.

---

## 5. Page titles and metadata

| Surface | Copy |
|---|---|
| Home `<title>` | `AUX KORD | Independent music from Oregon` |
| Screen `<title>` | `Discover | AUX KORD` |
| Meta description | `AUX KORD. Music, creators and live shows. Upload your sound, build your page, sell tickets.` |
| Empty state | `Nothing here yet. Start with the catalogue.` |
| Loading | `Loading the catalogue.` |
| Error | `That didn’t load. Try again, or open the catalogue.` |

The preview uses these rules. The live app’s current dynamic title format is `Tides · AUX KORD`; the copy deck below changes it to a pipe so the two surfaces match.

---

## 6. Microcopy patterns

**Buttons:** verb first, sentence case, no period.

- `Log in` / `Log out` (not Sign in / Sign out)
- `Create account` (primary), `Sign up` only where the live nav already uses it for space
- `Start listening`
- `Open the Release desk`
- `Copy KORD link`
- `Save` / `Saved`
- `Collect` / `Collected`

**Empty states:** what is missing, then the next action.

> Nothing played in this browser yet. Start with the catalogue.

**Errors:** what happened, then what to do. No blame, no “oops.”

> That didn’t save. Check your connection and try again.

**Destructive actions:** name the object and the consequence.

> Remove “MAD 4” from your Tides? The release stays in the catalogue.

**Success:** short, specific, no confetti.

> Saved to your Tides.

---

## 7. What changed in the preview

| Before | After | Why |
|---|---|---|
| `AUX KORD, revamp preview` | `AUX KORD | Independent music from Oregon` | Brand-first title, no internal jargon |
| `A ten screen preview of the AUX KORD revamp…` | `A ten-screen working preview of AUX KORD…` | Plain description, hyphenated compound |
| `Independent music, Oregon` | `Independent music from Oregon` | One descriptor everywhere |
| `Sign in` | `Log in` | Matches the live app and the product lexicon |
| `synthesised` | `synthesized` | US spelling |
| `release desk` | `Release desk` | Sentence-case feature name |
| `Discover, AUX KORD` | `Discover | AUX KORD` | One title separator |
| `8 December 2026` | `December 8, 2026` | US date format |
| `12 December` / `19 December` | `December 12` / `December 19` | US date format |
| `Doors 7pm` / `8pm` | `Doors 7 pm` / `8 pm` | Time style |
| `33⅓ rpm` | `33⅓ RPM` | Matches the live record labels |
| `Bla$toff, WAV-0001, demo audio` | `Bla$toff, WAV-0001. Demo audio.` | No comma-glued metadata |

The preview build is `revamp.html` / `auxkord-preview.html`; `design/check.mjs` reports **0 FAIL, 0 WARN**, and the build has **0 external requests**.

---

## 8. Live copy deck (source edits, not CSS)

The live app is nginx static HTML plus app JS and PHP. `auxkord-theme.css` cannot change words. These are the exact edits for whoever has the live source:

### `index.html`

| Current | Change to | Note |
|---|---|---|
| `<title>AUX KORD</title>` | `<title>AUX KORD | Independent music from Oregon</title>` | Home title gains the descriptor |
| `AUX KORD — music, creators and live shows. Upload your sound, build your page, sell tickets.` | `AUX KORD. Music, creators and live shows. Upload your sound, build your page, sell tickets.` | No em dash in metadata |
| `Get the app` | Keep | Clear |
| `Security & payments` | Keep | Clear |
| `© DOTWAVE LLC` | Keep | Legal name is correct |

### `app/auxkord-title.js` (or the title helper)

| Current | Change to |
|---|---|
| `Tides · AUX KORD` | `Tides | AUX KORD` |
| `Library · AUX KORD` | `Library | AUX KORD` |
| Any `Screen · AUX KORD` | `Screen | AUX KORD` |

### `app/press26-press.js`

| Current | Change to | Note |
|---|---|---|
| `Release desk` | Keep | Sentence case is correct |
| `Log in` | Keep | Correct |
| `WAVE-DIST` | Keep | Brand name |
| `Made in Oregon` | Keep | Concrete |

### App bundle / feed cards

| Current | Change to | Note |
|---|---|---|
| `WAV-0001 · 33⅓ RPM` | `WAV-0001, 33⅓ RPM` or two separate spans | Card metadata, not a physical label |
| `Sign up` and `Create account` used for the same action | `Create account` for the primary CTA; keep `Sign up` only in the compact nav | One action, one name |
| `Release Desk` (if it appears in any source) | `Release desk` | Sentence case |
| `synthesised` (if it appears) | `synthesized` | US spelling |
| `33⅓ rpm` (if it appears) | `33⅓ RPM` | Unit case |

### Live KORD scanner labels

The live app currently uses “DOT” for the scannable artist code in `core.js` (scanner tab, “My DOT”, “DOT code”, “DOT link”). Rename every user-facing occurrence to **KORD**; keep **DOTWAVE LLC** untouched.

| Current | Change to | Note |
|---|---|---|
| `DOT` scanner tab / `My DOT` / `DOT code` / `DOT link` | `KORD` / `My KORD` / `KORD code` / `KORD link` | User-facing rename only |
| `DOTWAVE LLC` | Keep | Legal entity, not the code brand |
| `DOT` in internal JS variables, IDs or storage keys | Keep or migrate deliberately | Not visible; do not break saved data |

### Keep as-is

- `PRESS 26 · SIDE A` and `33⅓ RPM · DOTWAVE LLC` on the vinyl label. The dot is a physical label separator, not UI copy.
- `Press it once. Play it everywhere.` — the live home promise.
- `Independent music from Oregon, on the record.` — the descriptor.
- The sidebar logo and its 150px size. Copy work never touches the mark.

**Deployment note:** these are source edits. They are not part of the CSS-only theme and must not be faked with `content:` or pseudo-elements. A CSS text replacement would be invisible to screen readers, unselectable and fragile.

---

## 9. QA checklist

- [ ] The name is `AUX KORD` everywhere, including `<title>`, meta, footer and alt text.
- [ ] The descriptor is exactly `Independent music from Oregon, on the record.`
- [ ] `Log in` / `Log out`, never `Sign in` / `Sign out`.
- [ ] `Release desk`, `Tides`, `Surfing`, `Booth`, `KORD`, `Pressings`, `Creators`.
- [ ] US spelling and US dates.
- [ ] `33⅓ RPM`, `45 RPM`.
- [ ] No exclamation marks, no “unlock,” no “supercharge.”
- [ ] Every empty state has a next action.
- [ ] Every error says what happened and what to do.
- [ ] Page titles use `|`, not a comma or middle dot.
- [ ] Physical label dots are the only dots used as separators.
- [ ] The logo is unchanged at 150px.
- [ ] Screen reader names still match visible labels.

---

## 10. Sources

- Apple Human Interface Guidelines, **Writing**: voice stays consistent, tone adapts to context; clear, plain language. https://developer.apple.com/design/human-interface-guidelines/writing
- GOV.UK Service Manual, **Writing for user interfaces**: minimize cognitive load, use the user’s language, keep copy short and direct. https://www.gov.uk/service-manual/design/writing-for-user-interfaces
- Nielsen Norman Group, **UX Writing: FAQs from Practitioners**: voice vs tone; plain language helps all literacy levels. https://www.nngroup.com/articles/ux-writing-faqs/
- Adobe Spectrum, **Voice and tone**: the same concept should not have multiple terms; be clear, genuine and concise; do not be overly enthusiastic about routine actions. https://spectrum.adobe.com/content/voice-and-tone
- Microsoft Learn, **Recommendations for writing user interface content**: plain language, sentences of 25 words or less, avoid jargon. https://learn.microsoft.com/en-us/power-platform/well-architected/experience-optimization/user-interface-content
- W3C, **WCAG 2.2 — Labels or Instructions (3.3.2)**: visible labels must match accessible names. https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html
