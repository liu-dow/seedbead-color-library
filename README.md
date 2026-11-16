# Bead Colour Library

**Data model and rendering notes for the bead colour chart at [seedbeadpattern.com/colors](https://seedbeadpattern.com/colors)**, plus a dependency-free reference renderer that rebuilds the grid, the search and the filters from a single JSON file.

The chart is a catalogue of **206 beading colours** — 186 MIYUKI Delica 11/0 (DB codes) and 20 TOHO Round 11/0 (TR codes) — organised by **finish** rather than by hue. This repository documents how that data is shaped and how it is turned into something you can browse.

## The catalogue at a glance

| Catalogue | Brand | Code shape | Colours |
| --- | --- | --- | ---: |
| MIYUKI Delica 11/0 | MIYUKI | `DB-` + 4 digits, zero-padded | 186 |
| TOHO Round 11/0 | TOHO | `TR-11-` + 1–2 digits | 20 |

| Finish | Colours | What the coating does |
| --- | ---: | --- |
| Opaque | 102 | Solid glass with a glossy glaze. The workhorse of most patterns. |
| Matte | 30 | Etched to a soft frost. No glare, so shapes read clearly. |
| Metallic | 6 | Plated for a metal look. Reflections take on the colour of the bead. |
| Luster | 47 | A thin pearly coating that shifts colour as the light moves. |
| Transparent | 21 | See-through glass. Light passes through and the thread shows in the hole. |

Every code below has its own page on the source chart; the [colour index](#colour-index) lists all 206 with their links.

## Why finish comes before hue

A bead colour is not one value. The same nominal blue reads as a solid block when
opaque, as a glassy tint when transparent, as a dark mirror when metallic and as
a moving surface when luster. That is why the chart is not a rainbow: it is
grouped by finish, and each section says what the coating does to light.

For anyone building a pattern editor or a palette picker, this is the useful
lesson of the page. Hue sorting produces a wall of pretty swatches that cannot be
substituted for one another; finish grouping produces sets that actually behave
alike inside a finished piece.

## Repository layout

| Path | What it is |
| --- | --- |
| `data/bead-colors.json` | All 206 records plus finish metadata and counts. Single source of truth. |
| `docs/data-model.md` | Field-by-field schema, code namespaces, finish taxonomy, invariants. |
| `docs/rendering.md` | How data becomes a grid: layer model, colour resolution, surface treatment per finish. |
| `docs/filters-and-search.md` | Query normalisation, filter composition, edge cases. |
| `index.html` | Working demo: search, catalogue filter, finish filter, grouped grid. |
| `src/app.js` | Load, filter, group and render. No framework, no build step. |
| `src/color-resolver.js` | Name-to-swatch heuristic. Runs at build time to produce the palette sheet. |
| `scripts/build-colors-css.js` | Generates `assets/bead-colors.css`; `--check` fails if the sheet is stale. |
| `scripts/build-index.js` | Rebuilds the [colour index](#colour-index) from the data and the palette sheet. |
| `assets/bead-colors.css` | Generated palette: one rule per colour code, 206 in all. |
| `assets/styles.css` | Card, grid and five finish-specific swatch treatments. |

## Quick start

The demo loads its data with `fetch`, so it needs an HTTP origin — opening the
file straight from disk will not work.

```bash
git clone https://github.com/liu-dow/seedbead-color-library.git
cd seedbead-color-library
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Any static server works; there is nothing to
install or compile.

## Using the palette

`assets/bead-colors.css` is a plain stylesheet with **one rule per colour code**.
No JavaScript involved — link it and address a bead by its code:

```html
<link rel="stylesheet" href="assets/bead-colors.css">

<span data-code="DB-0010"></span>       <!-- attribute form -->
<span class="bead-DB-0010"></span>      <!-- class form -->
```

Each rule sets two custom properties, so you can build your own visuals instead
of inheriting the demo's:

```css
[data-code="DB-2132"], .bead-DB-2132 { --bead: hsl(210, 30%, 52%); --bead-hi: hsl(210, 30%, 74%); }
```

| Property | What it holds |
| --- | --- |
| `--bead` | Base colour. Transparent glass carries alpha, so it needs something behind it. |
| `--bead-hi` | Highlight for a radial gradient. Near-white colours flip it to a shaded rim, otherwise the bead renders as a flat disc with no sphere. |

The sheet is generated, never hand-edited:

```bash
node scripts/build-colors-css.js           # regenerate after changing data or resolver
node scripts/build-colors-css.js --check   # exit 1 if the sheet is out of date
```

206 rules for 206 records, and the script refuses to write when those two counts
disagree — a colour added to the JSON cannot silently go unstyled. An unknown
code falls back to neutral grey rather than an empty box.

## What the renderer reproduces

- **Grouped grid.** One section per finish, in taxonomic order, each with a
  one-line rationale. Sections disappear when filters empty them.
- **Search that tolerates code formatting.** `DB-0200`, `db200` and `DB 200` all
  resolve to the same bead, because matching happens on a normalised string.
- **Two orthogonal filters.** Catalogue and finish compose with search as a
  logical AND, and the section layout survives filtering.
- **Linked cards.** Every name links to that colour's own page on the source
  chart, so the grid doubles as a navigable index.
- **Live result count.** `n of 206 colours`, announced politely to screen readers.
- **Two-tier colour, resolved in CSS.** A pigment swatch is synthesised from the
  colour words in the bead name and precompiled into a per-code stylesheet, so
  the page itself ships no colour logic. On the source chart the first tier is a
  credited product photograph; see the honesty note below.

## What is real and what is approximated

This matters more than the code.

**Real:** every code, name, brand, catalogue and finish assignment in
`data/bead-colors.json`, transcribed from the public chart. The counts — 206
records, 186 and 20 per catalogue, 102 / 30 / 6 / 47 / 21 per finish — reconcile
against the page's own numbers.

**Approximated:** every colour value. The chart renders beads but does not
publish RGB. `src/color-resolver.js` maps colour words onto hues and lets the
finish adjust saturation, lightness and alpha. It is a heuristic that makes the
demo legible; it is **not** a measurement and should never be used to match a
physical bead.

The source page is explicit about the same limit, and it is the right rule for
any reimplementation:

> Screen colours are approximate; choose physical beads by brand, size and code.

`DB-0200` identifies the same bead on every screen. A hex value does not.

## Not included, on purpose

No product photography (images on the source page are credited to MIYUKI and
TOHO), no prices, no stock levels, no physical dimensions. The dataset stays
small enough to reason about and honest about what it can support.

## Colour index

All 206 colours, grouped by finish, each code linked to its own page on the
source chart. The link is not hand-maintained — it follows one rule:

```
https://seedbeadpattern.com/colors/{id}
```

where `id` is `brand` + `code`, lowercased, with separators kept as they appear
in the code: `DB-0010` → `miyuki-db-0010`, `TR-11-55D` → `toho-tr-11-55d`.
Checked against the live site: a real code returns its colour page, an invented
one returns 404. The same value is stored as `url` on every record in
`data/bead-colors.json`, and the demo links each card through it.

The third column is that colour's `--bead` value from
`assets/bead-colors.css`, so a code, the page it points at and the CSS it
resolves to sit one line apart. Both the table and the sheet are generated — see
[Using the palette](#using-the-palette).

### Opaque (102)

| Code | Name | CSS `--bead` |
| --- | --- | --- |
| [DB-0010](https://seedbeadpattern.com/colors/miyuki-db-0010) | Opaque black | `hsl(0, 0%, 9%)` |
| [DB-0200](https://seedbeadpattern.com/colors/miyuki-db-0200) | Opaque white | `hsl(0, 0%, 97%)` |
| [DB-0721](https://seedbeadpattern.com/colors/miyuki-db-0721) | Opaque lemon | `hsl(55, 85%, 65%)` |
| [DB-0722](https://seedbeadpattern.com/colors/miyuki-db-0722) | Opaque orange | `hsl(28, 80%, 55%)` |
| [DB-0723](https://seedbeadpattern.com/colors/miyuki-db-0723) | Opaque cherry | `hsl(350, 65%, 45%)` |
| [DB-0724](https://seedbeadpattern.com/colors/miyuki-db-0724) | Opaque leaf | `hsl(110, 45%, 40%)` |
| [DB-0725](https://seedbeadpattern.com/colors/miyuki-db-0725) | Opaque sky | `hsl(200, 70%, 72%)` |
| [DB-0726](https://seedbeadpattern.com/colors/miyuki-db-0726) | Opaque indigo | `hsl(235, 55%, 30%)` |
| [DB-0727](https://seedbeadpattern.com/colors/miyuki-db-0727) | Opaque scarlet | `hsl(5, 75%, 48%)` |
| [DB-0728](https://seedbeadpattern.com/colors/miyuki-db-0728) | Opaque mauve | `hsl(310, 25%, 62%)` |
| [DB-0729](https://seedbeadpattern.com/colors/miyuki-db-0729) | Opaque turquoise | `hsl(180, 60%, 55%)` |
| [DB-0730](https://seedbeadpattern.com/colors/miyuki-db-0730) | Opaque cornflower | `hsl(220, 55%, 65%)` |
| [DB-0731](https://seedbeadpattern.com/colors/miyuki-db-0731) | Opaque pewter | `hsl(210, 8%, 52%)` |
| [DB-0732](https://seedbeadpattern.com/colors/miyuki-db-0732) | Opaque cream | `hsl(45, 45%, 90%)` |
| [DB-0733](https://seedbeadpattern.com/colors/miyuki-db-0733) | Opaque lime | `hsl(85, 70%, 55%)` |
| [DB-0734](https://seedbeadpattern.com/colors/miyuki-db-0734) | Opaque espresso | `hsl(22, 40%, 22%)` |
| [DB-0735](https://seedbeadpattern.com/colors/miyuki-db-0735) | Opaque cocoa | `hsl(22, 38%, 32%)` |
| [DB-1131](https://seedbeadpattern.com/colors/miyuki-db-1131) | Opaque sand | `hsl(40, 45%, 78%)` |
| [DB-1132](https://seedbeadpattern.com/colors/miyuki-db-1132) | Opaque saffron | `hsl(35, 80%, 55%)` |
| [DB-1133](https://seedbeadpattern.com/colors/miyuki-db-1133) | Opaque tangerine | `hsl(22, 80%, 55%)` |
| [DB-1134](https://seedbeadpattern.com/colors/miyuki-db-1134) | Opaque mahogany | `hsl(10, 50%, 30%)` |
| [DB-1135](https://seedbeadpattern.com/colors/miyuki-db-1135) | Opaque moss | `hsl(95, 30%, 40%)` |
| [DB-1136](https://seedbeadpattern.com/colors/miyuki-db-1136) | Opaque aqua | `hsl(185, 55%, 60%)` |
| [DB-1137](https://seedbeadpattern.com/colors/miyuki-db-1137) | Opaque periwinkle | `hsl(240, 55%, 68%)` |
| [DB-1138](https://seedbeadpattern.com/colors/miyuki-db-1138) | Opaque royal blue | `hsl(225, 70%, 45%)` |
| [DB-1139](https://seedbeadpattern.com/colors/miyuki-db-1139) | Opaque grey | `hsl(210, 6%, 55%)` |
| [DB-2101](https://seedbeadpattern.com/colors/miyuki-db-2101) | Duracoat opaque butter | `hsl(48, 70%, 72%)` |
| [DB-2102](https://seedbeadpattern.com/colors/miyuki-db-2102) | Duracoat opaque honey | `hsl(40, 70%, 55%)` |
| [DB-2103](https://seedbeadpattern.com/colors/miyuki-db-2103) | Duracoat opaque marigold | `hsl(40, 80%, 55%)` |
| [DB-2104](https://seedbeadpattern.com/colors/miyuki-db-2104) | Duracoat opaque tangerine | `hsl(22, 80%, 55%)` |
| [DB-2105](https://seedbeadpattern.com/colors/miyuki-db-2105) | Duracoat opaque taupe | `hsl(30, 15%, 55%)` |
| [DB-2106](https://seedbeadpattern.com/colors/miyuki-db-2106) | Duracoat opaque ochre | `hsl(35, 60%, 48%)` |
| [DB-2107](https://seedbeadpattern.com/colors/miyuki-db-2107) | Duracoat opaque caramel | `hsl(32, 50%, 50%)` |
| [DB-2108](https://seedbeadpattern.com/colors/miyuki-db-2108) | Duracoat opaque amber | `hsl(38, 75%, 52%)` |
| [DB-2109](https://seedbeadpattern.com/colors/miyuki-db-2109) | Duracoat opaque bronze | `hsl(30, 45%, 45%)` |
| [DB-2111](https://seedbeadpattern.com/colors/miyuki-db-2111) | Duracoat opaque peach | `hsl(25, 60%, 72%)` |
| [DB-2112](https://seedbeadpattern.com/colors/miyuki-db-2112) | Duracoat opaque salmon | `hsl(15, 65%, 62%)` |
| [DB-2113](https://seedbeadpattern.com/colors/miyuki-db-2113) | Duracoat opaque dusty pink | `hsl(345, 35%, 78%)` |
| [DB-2114](https://seedbeadpattern.com/colors/miyuki-db-2114) | Duracoat opaque watermelon | `hsl(350, 55%, 55%)` |
| [DB-2115](https://seedbeadpattern.com/colors/miyuki-db-2115) | Duracoat opaque flamingo | `hsl(10, 65%, 68%)` |
| [DB-2116](https://seedbeadpattern.com/colors/miyuki-db-2116) | Duracoat opaque bubblegum | `hsl(335, 60%, 72%)` |
| [DB-2117](https://seedbeadpattern.com/colors/miyuki-db-2117) | Duracoat opaque rose | `hsl(345, 40%, 62%)` |
| [DB-2118](https://seedbeadpattern.com/colors/miyuki-db-2118) | Duracoat opaque berry | `hsl(335, 50%, 40%)` |
| [DB-2119](https://seedbeadpattern.com/colors/miyuki-db-2119) | Duracoat opaque garnet | `hsl(350, 50%, 32%)` |
| [DB-2120](https://seedbeadpattern.com/colors/miyuki-db-2120) | Duracoat opaque mahogany | `hsl(10, 50%, 30%)` |
| [DB-2121](https://seedbeadpattern.com/colors/miyuki-db-2121) | Duracoat opaque chartreuse | `hsl(80, 65%, 50%)` |
| [DB-2122](https://seedbeadpattern.com/colors/miyuki-db-2122) | Duracoat opaque aqua | `hsl(185, 55%, 60%)` |
| [DB-2123](https://seedbeadpattern.com/colors/miyuki-db-2123) | Duracoat opaque sage | `hsl(100, 18%, 62%)` |
| [DB-2124](https://seedbeadpattern.com/colors/miyuki-db-2124) | Duracoat opaque khaki | `hsl(65, 30%, 55%)` |
| [DB-2125](https://seedbeadpattern.com/colors/miyuki-db-2125) | Duracoat opaque seafoam | `hsl(160, 40%, 75%)` |
| [DB-2126](https://seedbeadpattern.com/colors/miyuki-db-2126) | Duracoat opaque leaf | `hsl(110, 45%, 40%)` |
| [DB-2127](https://seedbeadpattern.com/colors/miyuki-db-2127) | Duracoat opaque sea green | `hsl(165, 35%, 45%)` |
| [DB-2128](https://seedbeadpattern.com/colors/miyuki-db-2128) | Duracoat opaque sky | `hsl(200, 70%, 72%)` |
| [DB-2129](https://seedbeadpattern.com/colors/miyuki-db-2129) | Duracoat opaque grey | `hsl(210, 6%, 55%)` |
| [DB-2130](https://seedbeadpattern.com/colors/miyuki-db-2130) | Duracoat opaque turquoise | `hsl(180, 60%, 55%)` |
| [DB-2131](https://seedbeadpattern.com/colors/miyuki-db-2131) | Duracoat opaque teal | `hsl(182, 55%, 38%)` |
| [DB-2132](https://seedbeadpattern.com/colors/miyuki-db-2132) | Duracoat opaque steel blue | `hsl(210, 30%, 52%)` |
| [DB-2133](https://seedbeadpattern.com/colors/miyuki-db-2133) | Duracoat opaque denim | `hsl(215, 35%, 48%)` |
| [DB-2134](https://seedbeadpattern.com/colors/miyuki-db-2134) | Duracoat opaque ocean | `hsl(205, 60%, 38%)` |
| [DB-2135](https://seedbeadpattern.com/colors/miyuki-db-2135) | Duracoat opaque capri | `hsl(195, 65%, 48%)` |
| [DB-2136](https://seedbeadpattern.com/colors/miyuki-db-2136) | Duracoat opaque wisteria | `hsl(270, 40%, 68%)` |
| [DB-2137](https://seedbeadpattern.com/colors/miyuki-db-2137) | Duracoat opaque rosewood | `hsl(10, 35%, 38%)` |
| [DB-2138](https://seedbeadpattern.com/colors/miyuki-db-2138) | Duracoat opaque lavender | `hsl(265, 50%, 78%)` |
| [DB-2139](https://seedbeadpattern.com/colors/miyuki-db-2139) | Duracoat opaque mulberry | `hsl(320, 40%, 42%)` |
| [DB-2140](https://seedbeadpattern.com/colors/miyuki-db-2140) | Duracoat opaque amethyst | `hsl(275, 45%, 55%)` |
| [DB-2141](https://seedbeadpattern.com/colors/miyuki-db-2141) | Duracoat opaque topaz | `hsl(35, 70%, 55%)` |
| [DB-2142](https://seedbeadpattern.com/colors/miyuki-db-2142) | Duracoat opaque cocoa | `hsl(22, 38%, 32%)` |
| [DB-2143](https://seedbeadpattern.com/colors/miyuki-db-2143) | Duracoat opaque midnight | `hsl(220, 55%, 18%)` |
| [DB-2144](https://seedbeadpattern.com/colors/miyuki-db-2144) | Duracoat opaque navy | `hsl(215, 55%, 26%)` |
| [DB-2351](https://seedbeadpattern.com/colors/miyuki-db-2351) | Duracoat opaque beige | `hsl(40, 30%, 82%)` |
| [DB-2352](https://seedbeadpattern.com/colors/miyuki-db-2352) | Duracoat opaque rust | `hsl(15, 60%, 40%)` |
| [DB-2353](https://seedbeadpattern.com/colors/miyuki-db-2353) | Duracoat opaque plum | `hsl(320, 30%, 32%)` |
| [DB-2354](https://seedbeadpattern.com/colors/miyuki-db-2354) | Duracoat opaque wine | `hsl(345, 55%, 28%)` |
| [DB-2355](https://seedbeadpattern.com/colors/miyuki-db-2355) | Duracoat opaque grape | `hsl(285, 40%, 40%)` |
| [DB-2356](https://seedbeadpattern.com/colors/miyuki-db-2356) | Duracoat opaque silver grey | `hsl(210, 6%, 72%)` |
| [DB-2357](https://seedbeadpattern.com/colors/miyuki-db-2357) | Duracoat opaque olive | `hsl(80, 35%, 40%)` |
| [DB-2358](https://seedbeadpattern.com/colors/miyuki-db-2358) | Duracoat opaque smoke | `hsl(210, 6%, 42%)` |
| [DB-2359](https://seedbeadpattern.com/colors/miyuki-db-2359) | Duracoat opaque violet | `hsl(285, 45%, 55%)` |
| [DB-2360](https://seedbeadpattern.com/colors/miyuki-db-2360) | Duracoat opaque aubergine | `hsl(300, 30%, 25%)` |
| [DB-2361](https://seedbeadpattern.com/colors/miyuki-db-2361) | Duracoat opaque old rose | `hsl(350, 25%, 55%)` |
| [DB-2362](https://seedbeadpattern.com/colors/miyuki-db-2362) | Duracoat opaque sand | `hsl(40, 45%, 78%)` |
| [DB-2363](https://seedbeadpattern.com/colors/miyuki-db-2363) | Duracoat opaque dusty rose | `hsl(350, 28%, 68%)` |
| [DB-2364](https://seedbeadpattern.com/colors/miyuki-db-2364) | Duracoat opaque tan | `hsl(32, 38%, 68%)` |
| [DB-2365](https://seedbeadpattern.com/colors/miyuki-db-2365) | Duracoat opaque gunmetal | `hsl(210, 10%, 35%)` |
| [DB-2366](https://seedbeadpattern.com/colors/miyuki-db-2366) | Duracoat opaque pearl grey | `hsl(210, 8%, 80%)` |
| [DB-2367](https://seedbeadpattern.com/colors/miyuki-db-2367) | Duracoat opaque pewter | `hsl(210, 8%, 52%)` |
| [DB-2368](https://seedbeadpattern.com/colors/miyuki-db-2368) | Duracoat opaque charcoal | `hsl(210, 7%, 28%)` |
| [TR-11-41](https://seedbeadpattern.com/colors/toho-tr-11-41) | Opaque white | `hsl(0, 0%, 97%)` |
| [TR-11-49](https://seedbeadpattern.com/colors/toho-tr-11-49) | Opaque black | `hsl(0, 0%, 9%)` |
| [TR-11-45](https://seedbeadpattern.com/colors/toho-tr-11-45) | Opaque red | `hsl(0, 70%, 45%)` |
| [TR-11-48](https://seedbeadpattern.com/colors/toho-tr-11-48) | Opaque blue | `hsl(215, 65%, 50%)` |
| [TR-11-47](https://seedbeadpattern.com/colors/toho-tr-11-47) | Opaque green | `hsl(130, 45%, 38%)` |
| [TR-11-42](https://seedbeadpattern.com/colors/toho-tr-11-42) | Opaque yellow | `hsl(50, 80%, 60%)` |
| [TR-11-43](https://seedbeadpattern.com/colors/toho-tr-11-43) | Opaque sky blue | `hsl(200, 65%, 62%)` |
| [TR-11-44](https://seedbeadpattern.com/colors/toho-tr-11-44) | Opaque lime | `hsl(85, 70%, 55%)` |
| [TR-11-46](https://seedbeadpattern.com/colors/toho-tr-11-46) | Opaque brown | `hsl(25, 40%, 32%)` |
| [TR-11-50](https://seedbeadpattern.com/colors/toho-tr-11-50) | Opaque orange | `hsl(28, 80%, 55%)` |
| [TR-11-51](https://seedbeadpattern.com/colors/toho-tr-11-51) | Opaque ivory | `hsl(45, 35%, 94%)` |
| [TR-11-52](https://seedbeadpattern.com/colors/toho-tr-11-52) | Opaque mauve | `hsl(310, 25%, 62%)` |
| [TR-11-53](https://seedbeadpattern.com/colors/toho-tr-11-53) | Opaque grey | `hsl(210, 6%, 55%)` |
| [TR-11-55](https://seedbeadpattern.com/colors/toho-tr-11-55) | Opaque turquoise | `hsl(180, 60%, 55%)` |
| [TR-11-55D](https://seedbeadpattern.com/colors/toho-tr-11-55d) | Opaque dark turquoise | `hsl(180, 60%, 55%)` |

### Matte (30)

| Code | Name | CSS `--bead` |
| --- | --- | --- |
| [DB-0301](https://seedbeadpattern.com/colors/miyuki-db-0301) | Matte metallic slate | `hsl(210, 11%, 52%)` |
| [DB-0310](https://seedbeadpattern.com/colors/miyuki-db-0310) | Matte charcoal | `hsl(210, 6%, 35%)` |
| [DB-0741](https://seedbeadpattern.com/colors/miyuki-db-0741) | Matte transparent crystal | `hsl(200, 21%, 97%)` |
| [DB-0742](https://seedbeadpattern.com/colors/miyuki-db-0742) | Matte transparent topaz | `hsl(35, 57%, 62%)` |
| [DB-0745](https://seedbeadpattern.com/colors/miyuki-db-0745) | Matte transparent cherry | `hsl(350, 53%, 52%)` |
| [DB-0746](https://seedbeadpattern.com/colors/miyuki-db-0746) | Matte transparent emerald | `hsl(150, 45%, 42%)` |
| [DB-0751](https://seedbeadpattern.com/colors/miyuki-db-0751) | Matte lemon | `hsl(55, 70%, 72%)` |
| [DB-0752](https://seedbeadpattern.com/colors/miyuki-db-0752) | Matte orange | `hsl(28, 66%, 62%)` |
| [DB-0755](https://seedbeadpattern.com/colors/miyuki-db-0755) | Matte sky | `hsl(200, 57%, 79%)` |
| [DB-0756](https://seedbeadpattern.com/colors/miyuki-db-0756) | Matte indigo | `hsl(235, 45%, 37%)` |
| [DB-0757](https://seedbeadpattern.com/colors/miyuki-db-0757) | Matte scarlet | `hsl(5, 61%, 55%)` |
| [DB-0760](https://seedbeadpattern.com/colors/miyuki-db-0760) | Matte cornflower | `hsl(220, 45%, 72%)` |
| [DB-0762](https://seedbeadpattern.com/colors/miyuki-db-0762) | Matte cream | `hsl(45, 37%, 97%)` |
| [DB-0766](https://seedbeadpattern.com/colors/miyuki-db-0766) | Matte transparent chartreuse | `hsl(80, 53%, 57%)` |
| [DB-0768](https://seedbeadpattern.com/colors/miyuki-db-0768) | Matte transparent denim | `hsl(215, 29%, 55%)` |
| [DB-1051](https://seedbeadpattern.com/colors/miyuki-db-1051) | Matte metallic cocoa | `hsl(22, 31%, 39%)` |
| [DB-1261](https://seedbeadpattern.com/colors/miyuki-db-1261) | Matte transparent copper | `hsl(22, 45%, 52%)` |
| [DB-1262](https://seedbeadpattern.com/colors/miyuki-db-1262) | Matte transparent garnet | `hsl(350, 41%, 39%)` |
| [DB-1263](https://seedbeadpattern.com/colors/miyuki-db-1263) | Matte transparent blush | `hsl(350, 29%, 89%)` |
| [DB-1266](https://seedbeadpattern.com/colors/miyuki-db-1266) | Matte transparent grass | `hsl(120, 33%, 49%)` |
| [DB-1267](https://seedbeadpattern.com/colors/miyuki-db-1267) | Matte transparent moss | `hsl(95, 25%, 47%)` |
| [DB-1268](https://seedbeadpattern.com/colors/miyuki-db-1268) | Matte transparent teal | `hsl(182, 45%, 45%)` |
| [DB-1269](https://seedbeadpattern.com/colors/miyuki-db-1269) | Matte transparent capri | `hsl(195, 53%, 55%)` |
| [DB-1271](https://seedbeadpattern.com/colors/miyuki-db-1271) | Matte transparent grey | `hsl(210, 5%, 62%)` |
| [DB-1272](https://seedbeadpattern.com/colors/miyuki-db-1272) | Matte transparent gold | `hsl(45, 57%, 57%)` |
| [DB-1582](https://seedbeadpattern.com/colors/miyuki-db-1582) | Matte saffron | `hsl(35, 66%, 62%)` |
| [DB-1583](https://seedbeadpattern.com/colors/miyuki-db-1583) | Matte tangerine | `hsl(22, 66%, 62%)` |
| [DB-1586](https://seedbeadpattern.com/colors/miyuki-db-1586) | Matte aqua | `hsl(185, 45%, 67%)` |
| [DB-1587](https://seedbeadpattern.com/colors/miyuki-db-1587) | Matte periwinkle | `hsl(240, 45%, 75%)` |
| [DB-1588](https://seedbeadpattern.com/colors/miyuki-db-1588) | Matte royal blue | `hsl(225, 57%, 52%)` |

### Metallic (6)

| Code | Name | CSS `--bead` |
| --- | --- | --- |
| [DB-0001](https://seedbeadpattern.com/colors/miyuki-db-0001) | Metallic gunmetal | `hsl(210, 11%, 32%)` |
| [DB-0002](https://seedbeadpattern.com/colors/miyuki-db-0002) | Metallic charcoal | `hsl(210, 7%, 25%)` |
| [DB-0003](https://seedbeadpattern.com/colors/miyuki-db-0003) | Metallic smoke | `hsl(210, 6%, 39%)` |
| [DB-0026](https://seedbeadpattern.com/colors/miyuki-db-0026) | Metallic pewter | `hsl(210, 8%, 49%)` |
| [DB-0031](https://seedbeadpattern.com/colors/miyuki-db-0031) | 24kt gold plated | `hsl(45, 74%, 47%)` |
| [DB-1002](https://seedbeadpattern.com/colors/miyuki-db-1002) | Metallic espresso | `hsl(22, 42%, 19%)` |

### Luster (47)

| Code | Name | CSS `--bead` |
| --- | --- | --- |
| [DB-0005](https://seedbeadpattern.com/colors/miyuki-db-0005) | Opaque gunmetal AB | `hsl(210, 11%, 38%)` |
| [DB-0041](https://seedbeadpattern.com/colors/miyuki-db-0041) | Crystal silver lined | `hsl(200, 27%, 95%)` |
| [DB-0047](https://seedbeadpattern.com/colors/miyuki-db-0047) | Blue silver lined | `hsl(215, 70%, 53%)` |
| [DB-0098](https://seedbeadpattern.com/colors/miyuki-db-0098) | Transparent rose luster | `hsl(345, 43%, 65%)` |
| [DB-0099](https://seedbeadpattern.com/colors/miyuki-db-0099) | Transparent tan luster | `hsl(32, 41%, 71%)` |
| [DB-0120](https://seedbeadpattern.com/colors/miyuki-db-0120) | Transparent wine gold luster | `hsl(345, 59%, 31%)` |
| [DB-0131](https://seedbeadpattern.com/colors/miyuki-db-0131) | Opaque smoke gold luster | `hsl(210, 6%, 45%)` |
| [DB-0151](https://seedbeadpattern.com/colors/miyuki-db-0151) | Orange AB | `hsl(28, 86%, 58%)` |
| [DB-0152](https://seedbeadpattern.com/colors/miyuki-db-0152) | Green AB | `hsl(130, 49%, 41%)` |
| [DB-0157](https://seedbeadpattern.com/colors/miyuki-db-0157) | Opaque cream AB | `hsl(45, 49%, 93%)` |
| [DB-0158](https://seedbeadpattern.com/colors/miyuki-db-0158) | Opaque rose AB | `hsl(345, 43%, 65%)` |
| [DB-0159](https://seedbeadpattern.com/colors/miyuki-db-0159) | Opaque red AB | `hsl(0, 76%, 48%)` |
| [DB-0160](https://seedbeadpattern.com/colors/miyuki-db-0160) | Opaque yellow AB | `hsl(50, 86%, 63%)` |
| [DB-0161](https://seedbeadpattern.com/colors/miyuki-db-0161) | Opaque coral AB | `hsl(12, 70%, 63%)` |
| [DB-0162](https://seedbeadpattern.com/colors/miyuki-db-0162) | Opaque raspberry AB | `hsl(340, 59%, 48%)` |
| [DB-0163](https://seedbeadpattern.com/colors/miyuki-db-0163) | Opaque green AB | `hsl(130, 49%, 41%)` |
| [DB-0164](https://seedbeadpattern.com/colors/miyuki-db-0164) | Opaque sky AB | `hsl(200, 76%, 75%)` |
| [DB-0165](https://seedbeadpattern.com/colors/miyuki-db-0165) | Opaque blue AB | `hsl(215, 70%, 53%)` |
| [DB-0166](https://seedbeadpattern.com/colors/miyuki-db-0166) | Opaque turquoise AB | `hsl(180, 65%, 58%)` |
| [DB-0167](https://seedbeadpattern.com/colors/miyuki-db-0167) | Opaque cornflower AB | `hsl(220, 59%, 68%)` |
| [DB-0168](https://seedbeadpattern.com/colors/miyuki-db-0168) | Opaque pewter AB | `hsl(210, 9%, 55%)` |
| [DB-0201](https://seedbeadpattern.com/colors/miyuki-db-0201) | White luster | `hsl(0, 0%, 97%)` |
| [DB-0214](https://seedbeadpattern.com/colors/miyuki-db-0214) | Opaque crimson luster | `hsl(345, 70%, 45%)` |
| [DB-1221](https://seedbeadpattern.com/colors/miyuki-db-1221) | Transparent mocha luster | `hsl(25, 27%, 48%)` |
| [DB-1223](https://seedbeadpattern.com/colors/miyuki-db-1223) | Transparent blush luster | `hsl(350, 38%, 85%)` |
| [DB-1225](https://seedbeadpattern.com/colors/miyuki-db-1225) | Transparent heather luster | `hsl(290, 22%, 68%)` |
| [DB-1226](https://seedbeadpattern.com/colors/miyuki-db-1226) | Transparent sage luster | `hsl(100, 19%, 65%)` |
| [DB-1228](https://seedbeadpattern.com/colors/miyuki-db-1228) | Transparent teal luster | `hsl(182, 59%, 41%)` |
| [DB-1231](https://seedbeadpattern.com/colors/miyuki-db-1231) | Transparent silver grey luster | `hsl(210, 6%, 75%)` |
| [DB-1391](https://seedbeadpattern.com/colors/miyuki-db-1391) | Bronze silver lined | `hsl(30, 49%, 48%)` |
| [DB-1392](https://seedbeadpattern.com/colors/miyuki-db-1392) | Chocolate silver lined | `hsl(25, 49%, 31%)` |
| [DB-1561](https://seedbeadpattern.com/colors/miyuki-db-1561) | Opaque sand luster | `hsl(40, 49%, 81%)` |
| [DB-1562](https://seedbeadpattern.com/colors/miyuki-db-1562) | Opaque saffron luster | `hsl(35, 86%, 58%)` |
| [DB-1564](https://seedbeadpattern.com/colors/miyuki-db-1564) | Opaque berry luster | `hsl(335, 54%, 43%)` |
| [DB-1565](https://seedbeadpattern.com/colors/miyuki-db-1565) | Opaque plum luster | `hsl(320, 32%, 35%)` |
| [DB-1566](https://seedbeadpattern.com/colors/miyuki-db-1566) | Opaque taupe luster | `hsl(30, 16%, 58%)` |
| [DB-1568](https://seedbeadpattern.com/colors/miyuki-db-1568) | Opaque periwinkle luster | `hsl(240, 59%, 71%)` |
| [DB-1573](https://seedbeadpattern.com/colors/miyuki-db-1573) | Opaque tangerine AB | `hsl(22, 86%, 58%)` |
| [DB-1578](https://seedbeadpattern.com/colors/miyuki-db-1578) | Opaque cobalt AB | `hsl(220, 81%, 45%)` |
| [DB-1681](https://seedbeadpattern.com/colors/miyuki-db-1681) | Mocha silver lined | `hsl(25, 27%, 48%)` |
| [DB-1683](https://seedbeadpattern.com/colors/miyuki-db-1683) | Cocoa silver lined | `hsl(22, 41%, 35%)` |
| [DB-1886](https://seedbeadpattern.com/colors/miyuki-db-1886) | Transparent citron luster | `hsl(70, 65%, 58%)` |
| [DB-1888](https://seedbeadpattern.com/colors/miyuki-db-1888) | Transparent pistachio luster | `hsl(85, 43%, 73%)` |
| [DB-1894](https://seedbeadpattern.com/colors/miyuki-db-1894) | Transparent spruce luster | `hsl(160, 32%, 35%)` |
| [DB-1895](https://seedbeadpattern.com/colors/miyuki-db-1895) | Transparent denim luster | `hsl(215, 38%, 51%)` |
| [DB-1897](https://seedbeadpattern.com/colors/miyuki-db-1897) | Transparent slate luster | `hsl(210, 15%, 48%)` |
| [DB-1900](https://seedbeadpattern.com/colors/miyuki-db-1900) | Opaque ivory luster | `hsl(45, 38%, 97%)` |

### Transparent (21)

| Code | Name | CSS `--bead` |
| --- | --- | --- |
| [DB-0141](https://seedbeadpattern.com/colors/miyuki-db-0141) | Transparent crystal | `hsla(200, 24%, 97%, 0.72)` |
| [DB-0702](https://seedbeadpattern.com/colors/miyuki-db-0702) | Transparent amber | `hsla(38, 71%, 62%, 0.72)` |
| [DB-0703](https://seedbeadpattern.com/colors/miyuki-db-0703) | Transparent orange | `hsla(28, 76%, 65%, 0.72)` |
| [DB-0704](https://seedbeadpattern.com/colors/miyuki-db-0704) | Transparent cherry | `hsla(350, 62%, 55%, 0.72)` |
| [DB-0705](https://seedbeadpattern.com/colors/miyuki-db-0705) | Transparent forest | `hsla(140, 38%, 38%, 0.72)` |
| [DB-0707](https://seedbeadpattern.com/colors/miyuki-db-0707) | Transparent indigo | `hsla(235, 52%, 40%, 0.72)` |
| [DB-0709](https://seedbeadpattern.com/colors/miyuki-db-0709) | Transparent chocolate | `hsla(25, 43%, 38%, 0.72)` |
| [DB-0710](https://seedbeadpattern.com/colors/miyuki-db-0710) | Transparent mustard | `hsla(45, 62%, 55%, 0.72)` |
| [DB-0712](https://seedbeadpattern.com/colors/miyuki-db-0712) | Transparent lime | `hsla(85, 67%, 65%, 0.72)` |
| [DB-1103](https://seedbeadpattern.com/colors/miyuki-db-1103) | Transparent blush | `hsla(350, 33%, 92%, 0.72)` |
| [DB-1105](https://seedbeadpattern.com/colors/miyuki-db-1105) | Transparent grape | `hsla(285, 38%, 50%, 0.72)` |
| [DB-1106](https://seedbeadpattern.com/colors/miyuki-db-1106) | Transparent grass | `hsla(120, 38%, 52%, 0.72)` |
| [DB-1108](https://seedbeadpattern.com/colors/miyuki-db-1108) | Transparent teal | `hsla(182, 52%, 48%, 0.72)` |
| [DB-1109](https://seedbeadpattern.com/colors/miyuki-db-1109) | Transparent capri | `hsla(195, 62%, 58%, 0.72)` |
| [DB-1110](https://seedbeadpattern.com/colors/miyuki-db-1110) | Transparent cobalt | `hsla(220, 71%, 52%, 0.72)` |
| [DB-1111](https://seedbeadpattern.com/colors/miyuki-db-1111) | Transparent grey | `hsla(210, 6%, 65%, 0.72)` |
| [TR-11-1](https://seedbeadpattern.com/colors/toho-tr-11-1) | Transparent crystal | `hsla(200, 24%, 97%, 0.72)` |
| [TR-11-3](https://seedbeadpattern.com/colors/toho-tr-11-3) | Transparent aqua | `hsla(185, 52%, 70%, 0.72)` |
| [TR-11-5](https://seedbeadpattern.com/colors/toho-tr-11-5) | Transparent red | `hsla(0, 67%, 55%, 0.72)` |
| [TR-11-7](https://seedbeadpattern.com/colors/toho-tr-11-7) | Transparent green | `hsla(130, 43%, 48%, 0.72)` |
| [TR-11-8](https://seedbeadpattern.com/colors/toho-tr-11-8) | Transparent cobalt | `hsla(220, 71%, 52%, 0.72)` |

## Attribution and licence

Colour names, codes and catalogue structure belong to MIYUKI and TOHO and are
referenced here for identification. This project is not affiliated with, or
endorsed by, either manufacturer or by seedbeadpattern.com. Code and
documentation are released under the [MIT licence](LICENSE).
