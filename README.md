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
| `src/color-resolver.js` | Name-to-swatch heuristic — the stand-in for the chart's colour data. |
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
- **Two-tier colour.** A pigment swatch is synthesised from the colour words in
  the bead name, then restyled by finish. On the source chart the first tier is a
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

### Opaque (102)

| Code | Name |
| --- | --- |
| [DB-0010](https://seedbeadpattern.com/colors/miyuki-db-0010) | Opaque black |
| [DB-0200](https://seedbeadpattern.com/colors/miyuki-db-0200) | Opaque white |
| [DB-0721](https://seedbeadpattern.com/colors/miyuki-db-0721) | Opaque lemon |
| [DB-0722](https://seedbeadpattern.com/colors/miyuki-db-0722) | Opaque orange |
| [DB-0723](https://seedbeadpattern.com/colors/miyuki-db-0723) | Opaque cherry |
| [DB-0724](https://seedbeadpattern.com/colors/miyuki-db-0724) | Opaque leaf |
| [DB-0725](https://seedbeadpattern.com/colors/miyuki-db-0725) | Opaque sky |
| [DB-0726](https://seedbeadpattern.com/colors/miyuki-db-0726) | Opaque indigo |
| [DB-0727](https://seedbeadpattern.com/colors/miyuki-db-0727) | Opaque scarlet |
| [DB-0728](https://seedbeadpattern.com/colors/miyuki-db-0728) | Opaque mauve |
| [DB-0729](https://seedbeadpattern.com/colors/miyuki-db-0729) | Opaque turquoise |
| [DB-0730](https://seedbeadpattern.com/colors/miyuki-db-0730) | Opaque cornflower |
| [DB-0731](https://seedbeadpattern.com/colors/miyuki-db-0731) | Opaque pewter |
| [DB-0732](https://seedbeadpattern.com/colors/miyuki-db-0732) | Opaque cream |
| [DB-0733](https://seedbeadpattern.com/colors/miyuki-db-0733) | Opaque lime |
| [DB-0734](https://seedbeadpattern.com/colors/miyuki-db-0734) | Opaque espresso |
| [DB-0735](https://seedbeadpattern.com/colors/miyuki-db-0735) | Opaque cocoa |
| [DB-1131](https://seedbeadpattern.com/colors/miyuki-db-1131) | Opaque sand |
| [DB-1132](https://seedbeadpattern.com/colors/miyuki-db-1132) | Opaque saffron |
| [DB-1133](https://seedbeadpattern.com/colors/miyuki-db-1133) | Opaque tangerine |
| [DB-1134](https://seedbeadpattern.com/colors/miyuki-db-1134) | Opaque mahogany |
| [DB-1135](https://seedbeadpattern.com/colors/miyuki-db-1135) | Opaque moss |
| [DB-1136](https://seedbeadpattern.com/colors/miyuki-db-1136) | Opaque aqua |
| [DB-1137](https://seedbeadpattern.com/colors/miyuki-db-1137) | Opaque periwinkle |
| [DB-1138](https://seedbeadpattern.com/colors/miyuki-db-1138) | Opaque royal blue |
| [DB-1139](https://seedbeadpattern.com/colors/miyuki-db-1139) | Opaque grey |
| [DB-2101](https://seedbeadpattern.com/colors/miyuki-db-2101) | Duracoat opaque butter |
| [DB-2102](https://seedbeadpattern.com/colors/miyuki-db-2102) | Duracoat opaque honey |
| [DB-2103](https://seedbeadpattern.com/colors/miyuki-db-2103) | Duracoat opaque marigold |
| [DB-2104](https://seedbeadpattern.com/colors/miyuki-db-2104) | Duracoat opaque tangerine |
| [DB-2105](https://seedbeadpattern.com/colors/miyuki-db-2105) | Duracoat opaque taupe |
| [DB-2106](https://seedbeadpattern.com/colors/miyuki-db-2106) | Duracoat opaque ochre |
| [DB-2107](https://seedbeadpattern.com/colors/miyuki-db-2107) | Duracoat opaque caramel |
| [DB-2108](https://seedbeadpattern.com/colors/miyuki-db-2108) | Duracoat opaque amber |
| [DB-2109](https://seedbeadpattern.com/colors/miyuki-db-2109) | Duracoat opaque bronze |
| [DB-2111](https://seedbeadpattern.com/colors/miyuki-db-2111) | Duracoat opaque peach |
| [DB-2112](https://seedbeadpattern.com/colors/miyuki-db-2112) | Duracoat opaque salmon |
| [DB-2113](https://seedbeadpattern.com/colors/miyuki-db-2113) | Duracoat opaque dusty pink |
| [DB-2114](https://seedbeadpattern.com/colors/miyuki-db-2114) | Duracoat opaque watermelon |
| [DB-2115](https://seedbeadpattern.com/colors/miyuki-db-2115) | Duracoat opaque flamingo |
| [DB-2116](https://seedbeadpattern.com/colors/miyuki-db-2116) | Duracoat opaque bubblegum |
| [DB-2117](https://seedbeadpattern.com/colors/miyuki-db-2117) | Duracoat opaque rose |
| [DB-2118](https://seedbeadpattern.com/colors/miyuki-db-2118) | Duracoat opaque berry |
| [DB-2119](https://seedbeadpattern.com/colors/miyuki-db-2119) | Duracoat opaque garnet |
| [DB-2120](https://seedbeadpattern.com/colors/miyuki-db-2120) | Duracoat opaque mahogany |
| [DB-2121](https://seedbeadpattern.com/colors/miyuki-db-2121) | Duracoat opaque chartreuse |
| [DB-2122](https://seedbeadpattern.com/colors/miyuki-db-2122) | Duracoat opaque aqua |
| [DB-2123](https://seedbeadpattern.com/colors/miyuki-db-2123) | Duracoat opaque sage |
| [DB-2124](https://seedbeadpattern.com/colors/miyuki-db-2124) | Duracoat opaque khaki |
| [DB-2125](https://seedbeadpattern.com/colors/miyuki-db-2125) | Duracoat opaque seafoam |
| [DB-2126](https://seedbeadpattern.com/colors/miyuki-db-2126) | Duracoat opaque leaf |
| [DB-2127](https://seedbeadpattern.com/colors/miyuki-db-2127) | Duracoat opaque sea green |
| [DB-2128](https://seedbeadpattern.com/colors/miyuki-db-2128) | Duracoat opaque sky |
| [DB-2129](https://seedbeadpattern.com/colors/miyuki-db-2129) | Duracoat opaque grey |
| [DB-2130](https://seedbeadpattern.com/colors/miyuki-db-2130) | Duracoat opaque turquoise |
| [DB-2131](https://seedbeadpattern.com/colors/miyuki-db-2131) | Duracoat opaque teal |
| [DB-2132](https://seedbeadpattern.com/colors/miyuki-db-2132) | Duracoat opaque steel blue |
| [DB-2133](https://seedbeadpattern.com/colors/miyuki-db-2133) | Duracoat opaque denim |
| [DB-2134](https://seedbeadpattern.com/colors/miyuki-db-2134) | Duracoat opaque ocean |
| [DB-2135](https://seedbeadpattern.com/colors/miyuki-db-2135) | Duracoat opaque capri |
| [DB-2136](https://seedbeadpattern.com/colors/miyuki-db-2136) | Duracoat opaque wisteria |
| [DB-2137](https://seedbeadpattern.com/colors/miyuki-db-2137) | Duracoat opaque rosewood |
| [DB-2138](https://seedbeadpattern.com/colors/miyuki-db-2138) | Duracoat opaque lavender |
| [DB-2139](https://seedbeadpattern.com/colors/miyuki-db-2139) | Duracoat opaque mulberry |
| [DB-2140](https://seedbeadpattern.com/colors/miyuki-db-2140) | Duracoat opaque amethyst |
| [DB-2141](https://seedbeadpattern.com/colors/miyuki-db-2141) | Duracoat opaque topaz |
| [DB-2142](https://seedbeadpattern.com/colors/miyuki-db-2142) | Duracoat opaque cocoa |
| [DB-2143](https://seedbeadpattern.com/colors/miyuki-db-2143) | Duracoat opaque midnight |
| [DB-2144](https://seedbeadpattern.com/colors/miyuki-db-2144) | Duracoat opaque navy |
| [DB-2351](https://seedbeadpattern.com/colors/miyuki-db-2351) | Duracoat opaque beige |
| [DB-2352](https://seedbeadpattern.com/colors/miyuki-db-2352) | Duracoat opaque rust |
| [DB-2353](https://seedbeadpattern.com/colors/miyuki-db-2353) | Duracoat opaque plum |
| [DB-2354](https://seedbeadpattern.com/colors/miyuki-db-2354) | Duracoat opaque wine |
| [DB-2355](https://seedbeadpattern.com/colors/miyuki-db-2355) | Duracoat opaque grape |
| [DB-2356](https://seedbeadpattern.com/colors/miyuki-db-2356) | Duracoat opaque silver grey |
| [DB-2357](https://seedbeadpattern.com/colors/miyuki-db-2357) | Duracoat opaque olive |
| [DB-2358](https://seedbeadpattern.com/colors/miyuki-db-2358) | Duracoat opaque smoke |
| [DB-2359](https://seedbeadpattern.com/colors/miyuki-db-2359) | Duracoat opaque violet |
| [DB-2360](https://seedbeadpattern.com/colors/miyuki-db-2360) | Duracoat opaque aubergine |
| [DB-2361](https://seedbeadpattern.com/colors/miyuki-db-2361) | Duracoat opaque old rose |
| [DB-2362](https://seedbeadpattern.com/colors/miyuki-db-2362) | Duracoat opaque sand |
| [DB-2363](https://seedbeadpattern.com/colors/miyuki-db-2363) | Duracoat opaque dusty rose |
| [DB-2364](https://seedbeadpattern.com/colors/miyuki-db-2364) | Duracoat opaque tan |
| [DB-2365](https://seedbeadpattern.com/colors/miyuki-db-2365) | Duracoat opaque gunmetal |
| [DB-2366](https://seedbeadpattern.com/colors/miyuki-db-2366) | Duracoat opaque pearl grey |
| [DB-2367](https://seedbeadpattern.com/colors/miyuki-db-2367) | Duracoat opaque pewter |
| [DB-2368](https://seedbeadpattern.com/colors/miyuki-db-2368) | Duracoat opaque charcoal |
| [TR-11-41](https://seedbeadpattern.com/colors/toho-tr-11-41) | Opaque white |
| [TR-11-49](https://seedbeadpattern.com/colors/toho-tr-11-49) | Opaque black |
| [TR-11-45](https://seedbeadpattern.com/colors/toho-tr-11-45) | Opaque red |
| [TR-11-48](https://seedbeadpattern.com/colors/toho-tr-11-48) | Opaque blue |
| [TR-11-47](https://seedbeadpattern.com/colors/toho-tr-11-47) | Opaque green |
| [TR-11-42](https://seedbeadpattern.com/colors/toho-tr-11-42) | Opaque yellow |
| [TR-11-43](https://seedbeadpattern.com/colors/toho-tr-11-43) | Opaque sky blue |
| [TR-11-44](https://seedbeadpattern.com/colors/toho-tr-11-44) | Opaque lime |
| [TR-11-46](https://seedbeadpattern.com/colors/toho-tr-11-46) | Opaque brown |
| [TR-11-50](https://seedbeadpattern.com/colors/toho-tr-11-50) | Opaque orange |
| [TR-11-51](https://seedbeadpattern.com/colors/toho-tr-11-51) | Opaque ivory |
| [TR-11-52](https://seedbeadpattern.com/colors/toho-tr-11-52) | Opaque mauve |
| [TR-11-53](https://seedbeadpattern.com/colors/toho-tr-11-53) | Opaque grey |
| [TR-11-55](https://seedbeadpattern.com/colors/toho-tr-11-55) | Opaque turquoise |
| [TR-11-55D](https://seedbeadpattern.com/colors/toho-tr-11-55d) | Opaque dark turquoise |

### Matte (30)

| Code | Name |
| --- | --- |
| [DB-0301](https://seedbeadpattern.com/colors/miyuki-db-0301) | Matte metallic slate |
| [DB-0310](https://seedbeadpattern.com/colors/miyuki-db-0310) | Matte charcoal |
| [DB-0741](https://seedbeadpattern.com/colors/miyuki-db-0741) | Matte transparent crystal |
| [DB-0742](https://seedbeadpattern.com/colors/miyuki-db-0742) | Matte transparent topaz |
| [DB-0745](https://seedbeadpattern.com/colors/miyuki-db-0745) | Matte transparent cherry |
| [DB-0746](https://seedbeadpattern.com/colors/miyuki-db-0746) | Matte transparent emerald |
| [DB-0751](https://seedbeadpattern.com/colors/miyuki-db-0751) | Matte lemon |
| [DB-0752](https://seedbeadpattern.com/colors/miyuki-db-0752) | Matte orange |
| [DB-0755](https://seedbeadpattern.com/colors/miyuki-db-0755) | Matte sky |
| [DB-0756](https://seedbeadpattern.com/colors/miyuki-db-0756) | Matte indigo |
| [DB-0757](https://seedbeadpattern.com/colors/miyuki-db-0757) | Matte scarlet |
| [DB-0760](https://seedbeadpattern.com/colors/miyuki-db-0760) | Matte cornflower |
| [DB-0762](https://seedbeadpattern.com/colors/miyuki-db-0762) | Matte cream |
| [DB-0766](https://seedbeadpattern.com/colors/miyuki-db-0766) | Matte transparent chartreuse |
| [DB-0768](https://seedbeadpattern.com/colors/miyuki-db-0768) | Matte transparent denim |
| [DB-1051](https://seedbeadpattern.com/colors/miyuki-db-1051) | Matte metallic cocoa |
| [DB-1261](https://seedbeadpattern.com/colors/miyuki-db-1261) | Matte transparent copper |
| [DB-1262](https://seedbeadpattern.com/colors/miyuki-db-1262) | Matte transparent garnet |
| [DB-1263](https://seedbeadpattern.com/colors/miyuki-db-1263) | Matte transparent blush |
| [DB-1266](https://seedbeadpattern.com/colors/miyuki-db-1266) | Matte transparent grass |
| [DB-1267](https://seedbeadpattern.com/colors/miyuki-db-1267) | Matte transparent moss |
| [DB-1268](https://seedbeadpattern.com/colors/miyuki-db-1268) | Matte transparent teal |
| [DB-1269](https://seedbeadpattern.com/colors/miyuki-db-1269) | Matte transparent capri |
| [DB-1271](https://seedbeadpattern.com/colors/miyuki-db-1271) | Matte transparent grey |
| [DB-1272](https://seedbeadpattern.com/colors/miyuki-db-1272) | Matte transparent gold |
| [DB-1582](https://seedbeadpattern.com/colors/miyuki-db-1582) | Matte saffron |
| [DB-1583](https://seedbeadpattern.com/colors/miyuki-db-1583) | Matte tangerine |
| [DB-1586](https://seedbeadpattern.com/colors/miyuki-db-1586) | Matte aqua |
| [DB-1587](https://seedbeadpattern.com/colors/miyuki-db-1587) | Matte periwinkle |
| [DB-1588](https://seedbeadpattern.com/colors/miyuki-db-1588) | Matte royal blue |

### Metallic (6)

| Code | Name |
| --- | --- |
| [DB-0001](https://seedbeadpattern.com/colors/miyuki-db-0001) | Metallic gunmetal |
| [DB-0002](https://seedbeadpattern.com/colors/miyuki-db-0002) | Metallic charcoal |
| [DB-0003](https://seedbeadpattern.com/colors/miyuki-db-0003) | Metallic smoke |
| [DB-0026](https://seedbeadpattern.com/colors/miyuki-db-0026) | Metallic pewter |
| [DB-0031](https://seedbeadpattern.com/colors/miyuki-db-0031) | 24kt gold plated |
| [DB-1002](https://seedbeadpattern.com/colors/miyuki-db-1002) | Metallic espresso |

### Luster (47)

| Code | Name |
| --- | --- |
| [DB-0005](https://seedbeadpattern.com/colors/miyuki-db-0005) | Opaque gunmetal AB |
| [DB-0041](https://seedbeadpattern.com/colors/miyuki-db-0041) | Crystal silver lined |
| [DB-0047](https://seedbeadpattern.com/colors/miyuki-db-0047) | Blue silver lined |
| [DB-0098](https://seedbeadpattern.com/colors/miyuki-db-0098) | Transparent rose luster |
| [DB-0099](https://seedbeadpattern.com/colors/miyuki-db-0099) | Transparent tan luster |
| [DB-0120](https://seedbeadpattern.com/colors/miyuki-db-0120) | Transparent wine gold luster |
| [DB-0131](https://seedbeadpattern.com/colors/miyuki-db-0131) | Opaque smoke gold luster |
| [DB-0151](https://seedbeadpattern.com/colors/miyuki-db-0151) | Orange AB |
| [DB-0152](https://seedbeadpattern.com/colors/miyuki-db-0152) | Green AB |
| [DB-0157](https://seedbeadpattern.com/colors/miyuki-db-0157) | Opaque cream AB |
| [DB-0158](https://seedbeadpattern.com/colors/miyuki-db-0158) | Opaque rose AB |
| [DB-0159](https://seedbeadpattern.com/colors/miyuki-db-0159) | Opaque red AB |
| [DB-0160](https://seedbeadpattern.com/colors/miyuki-db-0160) | Opaque yellow AB |
| [DB-0161](https://seedbeadpattern.com/colors/miyuki-db-0161) | Opaque coral AB |
| [DB-0162](https://seedbeadpattern.com/colors/miyuki-db-0162) | Opaque raspberry AB |
| [DB-0163](https://seedbeadpattern.com/colors/miyuki-db-0163) | Opaque green AB |
| [DB-0164](https://seedbeadpattern.com/colors/miyuki-db-0164) | Opaque sky AB |
| [DB-0165](https://seedbeadpattern.com/colors/miyuki-db-0165) | Opaque blue AB |
| [DB-0166](https://seedbeadpattern.com/colors/miyuki-db-0166) | Opaque turquoise AB |
| [DB-0167](https://seedbeadpattern.com/colors/miyuki-db-0167) | Opaque cornflower AB |
| [DB-0168](https://seedbeadpattern.com/colors/miyuki-db-0168) | Opaque pewter AB |
| [DB-0201](https://seedbeadpattern.com/colors/miyuki-db-0201) | White luster |
| [DB-0214](https://seedbeadpattern.com/colors/miyuki-db-0214) | Opaque crimson luster |
| [DB-1221](https://seedbeadpattern.com/colors/miyuki-db-1221) | Transparent mocha luster |
| [DB-1223](https://seedbeadpattern.com/colors/miyuki-db-1223) | Transparent blush luster |
| [DB-1225](https://seedbeadpattern.com/colors/miyuki-db-1225) | Transparent heather luster |
| [DB-1226](https://seedbeadpattern.com/colors/miyuki-db-1226) | Transparent sage luster |
| [DB-1228](https://seedbeadpattern.com/colors/miyuki-db-1228) | Transparent teal luster |
| [DB-1231](https://seedbeadpattern.com/colors/miyuki-db-1231) | Transparent silver grey luster |
| [DB-1391](https://seedbeadpattern.com/colors/miyuki-db-1391) | Bronze silver lined |
| [DB-1392](https://seedbeadpattern.com/colors/miyuki-db-1392) | Chocolate silver lined |
| [DB-1561](https://seedbeadpattern.com/colors/miyuki-db-1561) | Opaque sand luster |
| [DB-1562](https://seedbeadpattern.com/colors/miyuki-db-1562) | Opaque saffron luster |
| [DB-1564](https://seedbeadpattern.com/colors/miyuki-db-1564) | Opaque berry luster |
| [DB-1565](https://seedbeadpattern.com/colors/miyuki-db-1565) | Opaque plum luster |
| [DB-1566](https://seedbeadpattern.com/colors/miyuki-db-1566) | Opaque taupe luster |
| [DB-1568](https://seedbeadpattern.com/colors/miyuki-db-1568) | Opaque periwinkle luster |
| [DB-1573](https://seedbeadpattern.com/colors/miyuki-db-1573) | Opaque tangerine AB |
| [DB-1578](https://seedbeadpattern.com/colors/miyuki-db-1578) | Opaque cobalt AB |
| [DB-1681](https://seedbeadpattern.com/colors/miyuki-db-1681) | Mocha silver lined |
| [DB-1683](https://seedbeadpattern.com/colors/miyuki-db-1683) | Cocoa silver lined |
| [DB-1886](https://seedbeadpattern.com/colors/miyuki-db-1886) | Transparent citron luster |
| [DB-1888](https://seedbeadpattern.com/colors/miyuki-db-1888) | Transparent pistachio luster |
| [DB-1894](https://seedbeadpattern.com/colors/miyuki-db-1894) | Transparent spruce luster |
| [DB-1895](https://seedbeadpattern.com/colors/miyuki-db-1895) | Transparent denim luster |
| [DB-1897](https://seedbeadpattern.com/colors/miyuki-db-1897) | Transparent slate luster |
| [DB-1900](https://seedbeadpattern.com/colors/miyuki-db-1900) | Opaque ivory luster |

### Transparent (21)

| Code | Name |
| --- | --- |
| [DB-0141](https://seedbeadpattern.com/colors/miyuki-db-0141) | Transparent crystal |
| [DB-0702](https://seedbeadpattern.com/colors/miyuki-db-0702) | Transparent amber |
| [DB-0703](https://seedbeadpattern.com/colors/miyuki-db-0703) | Transparent orange |
| [DB-0704](https://seedbeadpattern.com/colors/miyuki-db-0704) | Transparent cherry |
| [DB-0705](https://seedbeadpattern.com/colors/miyuki-db-0705) | Transparent forest |
| [DB-0707](https://seedbeadpattern.com/colors/miyuki-db-0707) | Transparent indigo |
| [DB-0709](https://seedbeadpattern.com/colors/miyuki-db-0709) | Transparent chocolate |
| [DB-0710](https://seedbeadpattern.com/colors/miyuki-db-0710) | Transparent mustard |
| [DB-0712](https://seedbeadpattern.com/colors/miyuki-db-0712) | Transparent lime |
| [DB-1103](https://seedbeadpattern.com/colors/miyuki-db-1103) | Transparent blush |
| [DB-1105](https://seedbeadpattern.com/colors/miyuki-db-1105) | Transparent grape |
| [DB-1106](https://seedbeadpattern.com/colors/miyuki-db-1106) | Transparent grass |
| [DB-1108](https://seedbeadpattern.com/colors/miyuki-db-1108) | Transparent teal |
| [DB-1109](https://seedbeadpattern.com/colors/miyuki-db-1109) | Transparent capri |
| [DB-1110](https://seedbeadpattern.com/colors/miyuki-db-1110) | Transparent cobalt |
| [DB-1111](https://seedbeadpattern.com/colors/miyuki-db-1111) | Transparent grey |
| [TR-11-1](https://seedbeadpattern.com/colors/toho-tr-11-1) | Transparent crystal |
| [TR-11-3](https://seedbeadpattern.com/colors/toho-tr-11-3) | Transparent aqua |
| [TR-11-5](https://seedbeadpattern.com/colors/toho-tr-11-5) | Transparent red |
| [TR-11-7](https://seedbeadpattern.com/colors/toho-tr-11-7) | Transparent green |
| [TR-11-8](https://seedbeadpattern.com/colors/toho-tr-11-8) | Transparent cobalt |

## Attribution and licence

Colour names, codes and catalogue structure belong to MIYUKI and TOHO and are
referenced here for identification. This project is not affiliated with, or
endorsed by, either manufacturer or by seedbeadpattern.com. Code and
documentation are released under the [MIT licence](LICENSE).
