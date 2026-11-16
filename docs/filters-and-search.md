# Filters and search

Three controls, one rule: everything composes as a logical AND, and the section
layout survives filtering.

| Control | Type | Values |
| --- | --- | --- |
| Search | free text | any substring of a name or a code |
| Catalogue | select | all, `MIYUKI Delica 11/0`, `TOHO Round 11/0` |
| Finish | select | all, `opaque`, `matte`, `metallic`, `luster`, `transparent` |

Result count sits at the right edge of the control bar and reads `n of 206
colours`.

## Query normalisation

People type codes the way they speak them, and none of those ways is the one the
catalogue uses. Normalise both sides before comparing, on two keys:

```js
// key 1: separators out, lowercased
value.toLowerCase().replace(/[\s\u00a0\-_]+/g, '')

// key 2: same, then strip leading zeros from every numeric run
//         DB-0200 -> db0200 -> db200
```

The first line makes `DB-0200`, `db0200`, `DB 0200`, `db_0200` and a
non-breaking-space paste all collapse to `db0200`. The second recovers the code
people actually say out loud: nobody says "DB dash zero two hundred", they say
"DB-200".

Both keys are built for the record's `code`, and the first also runs on `name`,
so every comparison is normalised-to-normalised and never normalised-to-raw.

| Typed | Normalised | Matches |
| --- | --- | --- |
| `DB-0200` | `db0200` | `DB-0200` |
| `db200` | `db200` | `DB-0200` — padding is not significant |
| `DB 0200` | `db0200` | `DB-0200` |
| `tr-11-55d` | `tr1155d` | `TR-11-55D` only, not `TR-11-55` |
| `royal blue` | `royalblue` | `Opaque royal blue`, `Matte royal blue` |
| `RoyalBlue` | `royalblue` | same two |

Matching is substring, not prefix. `200` finds `DB-0200`; `grey` finds every
compound containing it, `silver grey` and `pearl grey` included. Prefix matching
would be faster and would fail every user who remembers the colour but not the
first word.

## Composition

```js
record.finish === selectedFinish
  && record.catalogue === selectedCatalogue
  && (noQuery || code.includes(query) || name.includes(query))
```

Order in the code is irrelevant; order in the UI is not. Users expect the text
box to narrow the dropdowns' results, never the reverse, so query state is read
first and the section grouping is applied last. That way a search that returns
three records from Luster and one from Metallic renders two short sections in
taxonomic order, not one merged list sorted by relevance.

**No relevance ranking.** It is tempting, and it would fight the grouping.
Relevance sorting produces a list ordered by string similarity, which is exactly
the ordering that puts `Opaque black` next to `Opaque charcoal` and separates
both from `Metallic charcoal`. For a catalogue organised by finish, alphabetical
or relevance order is noise. The order of `data.finishes` is the order of the
answer.

## Result presentation

| Case | Behaviour |
| --- | --- |
| Section has no matches | Section is omitted entirely — no heading, no empty grid |
| No record matches any filter | One dashed panel with "widen the search or reset the filters" |
| Query is one character | Renders normally; 206 records is not worth a minimum-length rule |
| Query has no hits | Same empty panel; no suggestion engine, no "did you mean" |
| Count | Recomputed from the visible set, announced via `aria-live="polite"` |

## Edge cases worth knowing

- **The `D` suffix.** `TR-11-55` and `TR-11-55D` are different beads. Any
  normalisation that drops trailing letters to "clean up" a code merges them.
- **`grey` vs `gray`.** The catalogue spells it `grey` throughout. A search for
  `gray` returns nothing. If you extend this, map the alias in the query layer,
  not in the data.
- **`sea green` vs `green`.** Substring matching on a normalised string means
  `green` legitimately matches `sea green`, `green`, and `Opaque green AB`. That
  is the desired behaviour: a beader searching `green` wants all of them.
- **Colour words inside code words.** No current record has a code that collides
  with a colour name, but `DB-0141` (a transparent crystal) would match a search
  for `14`. Codes are digits, so this only bites below three characters. It is
  acceptable; the alternative is a tokenising search that is far slower to build
  than to regret.

## Implementation notes

The whole mechanism is about forty lines in `src/app.js`:

- `normalise()` — the one-line rule above, used on every comparison.
- `matches(record, finishId)` — the composition, taking the finish from the loop
  so sections never have to re-filter.
- `render()` — walks `data.finishes` in order, filters, and appends sections;
  skips empty ones; swaps in the empty state when nothing survives.

Cost is O(n) per keystroke over 206 records — roughly two thousand string
comparisons, which is under a millisecond on anything made this decade. No
debounce, no worker, no index. If the dataset grew past a few thousand records,
the first thing to add would be a debounce; the last thing would be a search
index.
