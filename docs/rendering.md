# Rendering

How 206 JSON records become a grid you can scan. The page is mostly typography
and empty space; the only saturated thing on it is the bead, which is the point.

## Layer model

```
page
├─ finish section            one per finish, in taxonomic order
│  ├─ heading                finish label
│  ├─ rationale              one sentence on what the coating does to light
│  └─ grid                   auto-fill columns, 146px minimum
│     └─ card
│        ├─ swatch           circle, aspect-ratio 1:1, two-stop radial gradient
│        ├─ name             colour label, up to two lines, links to the colour page
│        ├─ meta             brand · code
│        └─ badge            photo credit, only when a photograph exists
└─ footer                    the approximation disclaimer
```

Sections, not a flat list. A flat list would need a sort control, and every sort
control is an argument about whether `Opaque black` belongs next to `Metallic
charcoal` because both are dark. Grouping by finish answers that question once,
up front, and never has to be re-argued.

Each card's name links to that colour's own page on the source chart. It is the
cheapest useful thing an index can do: the grid answers "what does this look
like", the link answers "tell me more", and neither has to duplicate the other.
The code stays as plain text, so it can still be read and copied without
navigating away — which is the one thing people actually do with a code.

## Colour resolution

The source page resolves colour in two tiers and says so in one line:

> See close-up product photos with a small digital swatch for comparison.

**Tier 1 — product photograph.** A close-up of the actual bead, credited to
MIYUKI or TOHO. This carries information a swatch cannot: coating texture, the
way a lined bead looks through its wall, batch variation, the real size of the
hole. 164 of the 206 records have one.

**Tier 2 — drawn preview.** For the remaining 42 records (the early opaque
range, the plain transparents, a few others), the chart keeps a drawn preview
instead of a photograph.

**Tier 1.5 — the small swatch on a photo card.** Photo cards keep a small
digital swatch next to the photograph for comparison. That is the interesting
decision: the photograph is the truth, the swatch is the yardstick. A photo shot
under a warm lamp and a photo shot in daylight are not comparable; a swatch with
fixed geometry and flat light gives the eye something constant to calibrate
against.

### What this repository does instead

We have no photography. So `src/color-resolver.js` implements tier 2 only, and
does it from the one thing the dataset does contain — the colour words in each
name:

```
"Matte transparent sea green"
  → strip coating words  → "sea green"
  → match longest key    → [165, 35, 45]        hue, saturation, lightness
  → apply finish tweak   → hsla(165, 33%, 55%, 0.72)
```

Three details make the output stable rather than arbitrary:

- **Longest key first.** `"sea green"` is tested before `"green"`, so a compound
  name resolves on its head noun rather than its tail. `rosewood` does not
  become `rose`.
- **Coating words are stripped, not scored.** `Duracoat`, `opaque`, `silver
  lined`, `AB` and friends describe the surface, not the hue. Removing them
  before matching is what lets `Opaque gunmetal AB` land on a metal grey.
- **A deterministic fallback.** If no colour word matches, the name is hashed to
  a hue. Same name, same swatch, every render — no flicker, no randomness.

All 206 records in this dataset resolve on a known colour word; the fallback
exists so that adding a colour to the JSON cannot produce an invisible card.

### The palette is a stylesheet, not a runtime

The resolver runs at build time. `scripts/build-colors-css.js` walks the 206
records, calls `resolve()`, and writes one rule per colour code:

```css
[data-code="DB-2132"], .bead-DB-2132 { --bead: hsl(210, 30%, 52%); --bead-hi: hsl(210, 30%, 74%); }
```

Three consequences worth the extra file:

- **The page ships no colour logic.** `src/app.js` never computes a colour; it
  writes `data-code` onto the card and the cascade does the rest. Colour survives
  a JS error, and the palette is usable in static markup.
- **The values are inspectable.** Open the stylesheet and read what `DB-2132`
  costs in CSS. No console, no breakpoint.
- **Drift is caught, not assumed.** The script refuses to write when the rule
  count and the record count disagree, and `--check` exits non-zero if the sheet
  is stale. Both are one line in CI.

The near-white case is the reason `--bead-hi` is not simply "base plus 22%".
White and ivory clamp at 97% lightness, so a lighter highlight has nowhere to go
and the bead flattens into a disc. When the highlight would exceed the ceiling,
the pair inverts: base stays near-white and the "highlight" becomes a shaded rim
at 83%. Same two variables, opposite direction, and the sphere survives.

One cascade detail is load-bearing: `data-code` goes on the **swatch**, not on the
card. A custom property declared on an element always beats the same property
inherited from its parent, regardless of specificity — so a `--bead` fallback on
`.swatch` plus `data-code` on the card pins every bead to the fallback and the
palette silently never applies. The fallback therefore lives on `.card`, one
level up, where the swatch's own declaration can win. This is exactly the class
of bug that renders a plausible-looking page where every bead is the same grey.

## Surface treatment per finish

The finish does not change the hue much. It changes *how the surface answers
light*, and that is what the CSS encodes.

| Finish | What must be visible | Technique in `assets/styles.css` |
| --- | --- | --- |
| Opaque | gloss over full body, nothing passing through | Two-stop radial gradient with the highlight at 34% / 28%, hard inset shade at the bottom, no alpha |
| Matte | no specular highlight at all | Highlight moved to centre, saturation × 0.82, lightness +7, bottom shade softened to 10% |
| Metallic | one directional reflection, hard falloff to shadow | 150° linear gradient, white specular band at the top edge, near-black lower edge |
| Luster | pearly shift, luminous from more than one angle | Two off-axis radial highlights (30% / 24% and 72% / 80%) over a slightly boosted base |
| Transparent | light passes through, thread visible in the hole | Alpha 0.72, lightness +10, thin 1px rim, hole contrast reduced |

The hole is drawn as a pseudo-element on every swatch. It is a small thing that
does a lot of work: a flat circle reads as a colour chip, a circle with a hole
reads as a bead, and the whole page stops looking like a paint chart.

## Grid and density

```css
grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
```

One rule, no breakpoints, and the column count solves itself at every width:
four columns on a phone, seven or eight on a laptop. 146px is the width at which
a 100px swatch, a two-line name and `MIYUKI · DB-2132` still fit without
truncation.

Filtering re-renders entire sections rather than diffing cards. At 206 records
that is a few hundred nodes — cheaper than the bookkeeping a diff would need,
and it makes the "section disappears when empty" behaviour fall out for free.

## States

| State | Behaviour |
| --- | --- |
| Empty section | Section is not rendered at all. No heading with nothing under it. |
| No results | Single dashed panel with a suggestion to widen the search, never a blank page. |
| Loading | Synchronous enough to be invisible; the fetch is one local file. |
| Load failure | Explicit message naming the file and the likely cause (opened via `file://`), not a silent empty grid. |

## Accessibility

- The result count sits in an `aria-live="polite"` region, so filtering announces
  itself once rather than on every keystroke of a fast typist.
- Swatches are `aria-hidden`: colour is decoration, the name and code carry the
  meaning. Nothing on the page depends on hue alone.
- Every control is a real `<label>` + input/select pair, focusable in order, with
  a visible 2px focus ring.
- Hover lift is suppressed under `prefers-reduced-motion`.

## The fidelity boundary

This is the part worth being blunt about.

Screen colour is an approximation of a physical object, for at least four
independent reasons: sRGB is not calibrated across displays; photographs carry a
white balance; beads vary by dye lot; and a translucent bead's colour depends on
what is behind it. The source chart states the conclusion in one sentence —
choose physical beads by brand, size and code.

The design follows from that. Everything structural in the data is exact and
stable: 206 records, two catalogues, five finishes, codes that mean the same
thing everywhere. Everything chromatic is labelled as approximate and kept in
one function that can be replaced wholesale. `DB-0200` is the same bead in
Guangzhou and in Berlin. A hex value is not.

## Performance envelope

206 cards is roughly a thousand DOM nodes. No virtualisation is warranted and
adding it would be the wrong kind of clever. If this were extended to a full
manufacturer catalogue with photography, the thresholds change:

- Photos go in `<img loading="lazy">` inside a fixed `aspect-ratio` box, so the
  grid never shifts as they arrive.
- Budget around twenty images per viewport before the first paint starts to
  suffer on a mid-range phone.
- Filtering stays client-side up to a few thousand records; past that, a debounce
  on the input becomes necessary, and past ten thousand the data should move
  behind an endpoint.
