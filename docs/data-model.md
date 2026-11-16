# Data model

The catalogue is small enough to hold in memory: 206 records, about 28 KB as
JSON. That size is the reason the chart needs no pagination, no search endpoint
and no database — the whole thing ships as one file and is filtered in the
browser.

## Document shape

`data/bead-colors.json`

```json
{
  "meta": { },
  "finishes": [ ],
  "colors": [ ]
}
```

| Key | Type | Purpose |
| --- | --- | --- |
| `meta` | object | Provenance and totals, used for headings and result counts. |
| `meta.source` | string | Canonical URL the records were transcribed from. |
| `meta.retrieved` | string | ISO date of transcription, so drift is detectable later. |
| `meta.total` | number | Record count. Must equal `colors.length`. |
| `meta.catalogues` | array | `{ id, brand, count }` per product line; drives the catalogue filter. |
| `meta.notes` | string | The one caveat worth repeating: no colour values are recorded. |
| `finishes` | array | The five finishes **in display order**, each with `id`, `label`, `count`, `description`. |
| `colors` | array | The records. |

`finishes` is ordered, and the renderer depends on that order. It is not a
lookup table that happens to be an array.

## Colour record

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `id` | string | `miyuki-db-0010` | Stable slug, `brand` + `code`, lowercased. Use as a key, never as display text. |
| `brand` | string | `MIYUKI` | Uppercase; matches the credit printed on photo-bearing cards. |
| `catalogue` | string | `MIYUKI Delica 11/0` | Must equal one of `meta.catalogues[].id`. |
| `code` | string | `DB-0010` | Manufacturer code with prefix and any suffix. The only field that is unambiguous across screens. |
| `name` | string | `Opaque black` | Label as published. Contains coating words, so it is not a clean colour token. |
| `finish` | enum | `opaque` | One of `opaque`, `matte`, `metallic`, `luster`, `transparent`. |
| `photo` | boolean | `true` | Whether the source chart shows a credited product photograph. |
| `photoCredit` | string? | `MIYUKI` | Present **only** when `photo` is `true`. |
| `url` | string | `https://seedbeadpattern.com/colors/miyuki-db-0010` | The colour's own page on the source site. Derived from `id` by a fixed rule; see below. |

There is deliberately no `hex` field. See [rendering.md](rendering.md#colour-resolution).

## Per-colour pages

The chart publishes one page per colour, and the slug is exactly the `id` used
here — which is why `id` is `brand` + `code` rather than a sequential integer:

```
https://seedbeadpattern.com/colors/{id}

DB-0010    → miyuki-db-0010    → https://seedbeadpattern.com/colors/miyuki-db-0010
TR-11-55D  → toho-tr-11-55d    → https://seedbeadpattern.com/colors/toho-tr-11-55d
```

`url` is stored on every record rather than composed at render time, for two
reasons: a consumer that only reads the JSON still gets a working link, and the
rule can be validated against the stored value instead of assumed. Verified
against the live site — a real code returns its page, an invented one returns
404 — but the prefix is the one part that would break if the site ever
restructures, and a stored field makes that breakage visible in one diff.

## Code namespaces

Two manufacturers, two shapes of code, one shared idea: the code is the identity.

| Prefix | Catalogue | Pattern | Examples |
| --- | --- | --- | --- |
| `DB-` | MIYUKI Delica 11/0 | `DB-` + four digits, zero-padded | `DB-0010`, `DB-0200`, `DB-2101` |
| `TR-11-` | TOHO Round 11/0 | `TR-11-` + one or two digits | `TR-11-1`, `TR-11-41` |

Zero padding matters for display and is irrelevant for matching: `DB-0010` and
`DB-10` are the same bead, but only the padded form appears in the catalogue.
Normalise before comparing — see [filters-and-search.md](filters-and-search.md).

TOHO uses a trailing `D` for a darker variant of the base colour: `TR-11-55` is
turquoise, `TR-11-55D` is dark turquoise. Stripping that suffix silently merges
two different beads, which is why the suffix survives into the `id` too.

## Finish taxonomy

The five finishes are the primary axis of the catalogue. Copy, counts and order
as published:

| `id` | Label | Count | Published description |
| --- | --- | ---: | --- |
| `opaque` | Opaque | 102 | Solid glass with a glossy glaze. The workhorse of most patterns. |
| `matte` | Matte | 30 | Etched to a soft frost. No glare, so shapes read clearly. |
| `metallic` | Metallic | 6 | Plated for a metal look. Reflections take on the colour of the bead. |
| `luster` | Luster | 47 | A thin pearly coating that shifts colour as the light moves. |
| `transparent` | Transparent | 21 | See-through glass. Light passes through and the thread shows in the hole. |

Two notes on how this differs from the bead names:

1. **Names leak across finishes.** `Opaque gunmetal AB` sits in Luster, because
   the AB coating is what defines it. `Matte transparent crystal` sits in Matte,
   not Transparent. Grouping by the published finish, not by the first word of
   the name, is the only way to get these right.
2. **Duracoat is not a finish.** It is a coating-durability line of opaque
   colours. It appears in `name` and never in `finish`.

## Observed code clustering

The DB numbers are not random. Within this dataset the leading digits track the
finish family closely enough to be useful as a sanity check:

| Range | Typical finish | Notes |
| --- | --- | --- |
| `DB-00xx` | metallic, luster | Small block of plated and special-effect colours |
| `DB-01xx` | luster, transparent | AB and lined effects dominate |
| `DB-02xx` | opaque, luster | Core opaque range plus white luster |
| `DB-03xx` | matte | Matte specials |
| `DB-07xx` | transparent, matte | Plain and frosted transparents |
| `DB-11xx` | opaque, transparent | Mid-range solids |
| `DB-12xx` | matte, luster | Frosted and lined |
| `DB-13xx` | luster | Silver-lined browns |
| `DB-15xx`, `DB-16xx` | matte, luster | Later additions |
| `DB-18xx`, `DB-19xx` | luster | Sheer and pearly finishes |
| `DB-21xx`–`DB-23xx` | opaque | Duracoat opaque series |

Treat this as an observation about the catalogued subset, not as an official
MIYUKI taxonomy. The manufacturer's numbering is wider than what the chart
publishes, and a range that is "usually opaque" here may contain something else
entirely.

## Invariants

A record set is valid when all of these hold. They are cheap to check and catch
almost every transcription slip.

- `colors.length === meta.total`
- `id` values are unique, and `id === brand.toLowerCase() + '-' + code.toLowerCase()`
- `code` is unique within a `catalogue`
- `url === 'https://seedbeadpattern.com/colors/' + id`
- `finish` is one of the five known ids
- `photoCredit` is present if and only if `photo` is `true`
- Per-finish counts in `finishes`, and per-catalogue counts in `meta.catalogues`,
  both sum to `meta.total`

```js
const counts = colors.reduce(
  (acc, c) => ((acc[c.finish] = (acc[c.finish] || 0) + 1), acc),
  {}
);

const drift = finishes
  .filter((f) => counts[f.id] !== f.count)
  .map((f) => `${f.id}: declared ${f.count}, found ${counts[f.id]}`);

if (drift.length) throw new Error('count drift: ' + drift.join('; '));
```

## What is intentionally absent

- **RGB / HEX values.** The chart renders colour but does not publish numbers.
  Any value here would be invented, and an invented value in a bead catalogue is
  worse than no value: someone will match a bead against it.
- **Physical dimensions and hole size.** `11/0` names a family, not a tolerance.
- **Price, stock, supplier.** Commercial data ages faster than the model.
- **Photography.** Images on the source page are credited to MIYUKI and TOHO and
  are not redistributed here.
