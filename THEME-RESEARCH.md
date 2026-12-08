# AUX KORD — theme research brief

**Scope:** a CSS-only visual layer for the existing AUX KORD app. No markup, JavaScript, API, PHP, checkout, auth or logo changes.

**Method:** a focused review of primary HCI, W3C and front-end architecture sources. This is not a claim to have read 100 books; it is a deliberately small evidence base that can be checked, cited and applied. Each finding below maps to a decision in `auxkord-theme.css`.

---

## 1. Search and discovery are goal-directed, not just a list

The CHI study *Just Give Me What I Want: How People Use and Evaluate Music Search* found four recurring goals behind music search — **listen, organize, share, and fact-check** — and that people judge the experience on two axes: **success** (did I find it?) and **effort** (how much work did it take?). Search quality is therefore an interface problem, not only a ranking problem.

The same study and later work on Spotify customization show that recommendation-heavy surfaces can bury the thing a person already knows they want. Participants wanted clearer filters, more control over recommendations, and better separation between searching for music and searching for people.

**Implication for the theme:** keep search, filters and active states unmistakable. The theme gives the filter bar a paper surface with an ink active pill and a visible focus ring; it does not hide or reorder any control. It also keeps the search field visually distinct from the action buttons, so the primary path stays obvious.

Sources:
- https://dl.acm.org/doi/fullHtml/10.1145/3290605.3300529
- https://link.springer.com/chapter/10.1007/978-3-031-06417-3_3

---

## 2. Algorithmic curation can reduce enjoyment; control and transparency matter

A 2025 experience-sampling study with 144 participants and 6,920 measurement occasions found that sessions with **more algorithmic curation were enjoyed less**, while also feeling more novel and unexpected. Novelty was evaluated more positively mainly by people who were aware they were interacting with an algorithm and whose goals matched that interaction.

BBC R&D's *Designing for intentional discovery* reaches a compatible design conclusion: give people signposts and a sense of direction through a large catalogue instead of dropping them into an undifferentiated recommendation feed.

**Implication for the theme:** do not make the interface feel like an opaque slot machine. Keep editorial labels, section headings, counts and "why this" context legible. The theme increases contrast on metadata and section labels and keeps the lime accent for actions, not for body copy. It does not add motion or noise that would compete with the content.

Sources:
- https://dl.acm.org/doi/full/10.1145/3749012.3749040
- https://www.bbc.co.uk/rd/articles/2025-03-orbit-music-discovery-design
- https://transactions.ismir.net/articles/10.5334/tismir.60

---

## 3. Library changes are emotionally loaded; preserve familiar structure

The CHI 2023 case study of Spotify's Library redesign documents **change aversion** around a space users consider theirs. The lesson is not "never change"; it is that habitual surfaces need continuity, clear affordances and a migration path.

A 2025 heuristic evaluation of music-app interfaces in *Humanities and Social Sciences Communications* recommends reducing information load, improving visibility of common functions, simplifying flows and giving feedback that matches the user's context.

**Implication for the theme:** the theme is a skin, not a re-architecture. Navigation order, labels, routes, library tabs and player behavior are untouched. The sidebar keeps its existing logo at its existing 150px size. The theme only changes surface, type, spacing, borders and states, so existing habits survive.

Sources:
- https://dl.acm.org/doi/10.1145/3544549.3573875
- https://www.nature.com/articles/s41599-025-05424-4

---

## 4. WCAG 2.2 raises the bar for players and sticky chrome

W3C's media-player guidance requires keyboard support, visible focus, clear labels and sufficient contrast for text, controls and backgrounds. WCAG 2.2 adds **Focus Not Obscured (Minimum)** — a focused control must not be entirely hidden by sticky headers, sticky footers or non-modal overlays — and **Focus Appearance** requirements for a visible indicator. Target size and contrast are also explicit.

A fixed player plus a sticky top bar plus a sticky filter bar is exactly the layout that can swallow a keyboard focus ring.

**Implication for the theme:**
- Focus-visible outlines on the filter bar, player and mobile tab bar use a 2px lime ring with a 3px offset.
- Interactive elements get `scroll-margin-top` and `scroll-margin-bottom` so focus can scroll clear of the fixed player and sticky chrome.
- Coarse-pointer devices get a 44px minimum target on player buttons.
- The theme never uses lime as body text on paper; lime is reserved for actions, focus and accents.
- The theme does not add autoplaying motion. `prefers-reduced-motion` removes the card lift and forces immediate scrolling.

Sources:
- https://www.w3.org/WAI/media/av/player/
- https://www.w3.org/TR/WCAG22
- https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/Multimedia

---

## 5. Do not put an override theme in a cascade layer

Cascade layers are excellent for greenfield architecture, but **unlayered styles beat layered styles** regardless of specificity. The live app's CSS is unlayered. Wrapping the theme in `@layer` would therefore make it lose to the existing rules, which is the opposite of what an override layer needs.

MDN and Chrome's modern CSS guidance both recommend layers for explicit priority zones in a codebase you control; for a late-loaded override of an existing unlayered app, the reliable pattern is:

1. load the theme **last**;
2. scope selectors to the app root (`html.p26`);
3. match the specificity of the rules you must beat (for example `html.p26 #view > nav.fl-bar`);
4. use `!important` only for a state that is painted by an even stronger live selector, and comment why.

The theme follows that order. It uses tokens for colour and radius, scopes every rule under `html.p26`, matches the live filter-bar and player specificity, and uses `!important` only on the active filter-tab state.

Sources:
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers
- https://developer.chrome.com/docs/modern-web-guidance/guides/css/css
- https://developer.chrome.com/blog/cascade-layers
- https://firefox-source-docs.mozilla.org/code-quality/coding-style/css_guidelines.html

---

## 6. Expensive visual effects belong on the desktop, not the phone

Backdrop blur, full-viewport blend modes and large fixed overlays cost GPU time and can stutter on mid-range phones. The theme uses a paper grain at 2.8% opacity on desktop, then removes it below 900px. It replaces stacked backdrop blurs on the top bar, filter bar and tab bar with opaque paper surfaces below 760px. The result keeps the editorial feel on large screens and a cheaper, crisper surface on phones.

The theme also avoids external fonts, images, scripts or network requests. It is one CSS file, so it cannot delay or block the app's existing API/PHP calls.

---

## 7. What the theme deliberately does not do

- It does not change the sidebar logo, its size, its asset or its position.
- It does not change routes, labels, markup, player logic, auth, checkout, uploads or API/PHP behavior.
- It does not add plugins, tracking, external fonts or third-party scripts.
- It does not hide features to make the page look simpler.
- It does not claim that a visual layer can fix product problems that require interaction design: recommendation controls, library migration, search semantics and player keyboard behavior remain product work.

---

## Applied decisions in `auxkord-theme.css`

1. Warm paper canvas with a restrained radial light and a desktop-only grain.
2. Paper filter bar with an ink active tab and readable inactive tabs, matching the live selector specificity.
3. Teal player with light text, lime focus rings and 44px coarse-pointer targets.
4. Ink active navigation, lime focus rings and consistent 12–20px radii.
5. Teal "new drop" card instead of the muddy olive surface.
6. Mobile: no grain, no stacked backdrop blurs, clipped horizontal overflow, preserved inner shelves.
7. Tokens for palette and radius; no logo, layout or behavior changes.

**Deployment:** see `LIVE-THEME-INSTALL.md`. The production change is one `<link>` after the last existing stylesheet, plus a cache-busting query string. Rollback is removing that line.
---

## 8. December 2026 live-player pass

The production player was treated as a **record deck dock**, not as a Spotify-style bottom bar. That decision follows the product evidence without sanding off AUX KORD's identity:

- Music apps depend on **persistent playback and predictable transport**; the live player already keeps play, previous, next, seek, volume, queue and now-playing in one fixed surface. The theme does not move or hide them.
- Spotify's own now-playing guidance and 2025 queue updates show that the **now-playing view is a creator context**, not only a control strip. The theme keeps the artist/title links, likes and queue entry visible and raises their contrast.
- The 2025 music-app heuristic evaluation calls for **visible common functions and feedback**. Every player control keeps its existing label and hit area; the theme adds a visible focus ring and a now-playing dot rather than adding another control.
- The record jacket and vinyl are the product's distinctive object. Shrinking the player into a generic pill would remove the thing that makes AUX KORD recognisable, so the theme preserves the jacket-deck geometry and only adds depth, a tactile hover lift, truncation for long metadata and a lime volume accent.
- `prefers-reduced-motion` still removes nonessential motion; the hover lift is not required to understand or operate the deck.

Sources:
- https://www.webplayer.byspotify.com/
- https://support.spotify.com/us/article/now-playing/
- https://newsroom.spotify.com/2025-05-07/experience-a-new-dimension-of-music-discovery-with-more-controls-and-enhanced-tools/
- https://www.nature.com/articles/s41599-025-05424-4
