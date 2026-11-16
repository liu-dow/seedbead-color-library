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

## Attribution and licence

Colour names, codes and catalogue structure belong to MIYUKI and TOHO and are
referenced here for identification. This project is not affiliated with, or
endorsed by, either manufacturer or by seedbeadpattern.com. Code and
documentation are released under the [MIT licence](LICENSE).
