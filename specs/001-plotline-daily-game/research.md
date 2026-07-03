# Phase 0 Research — Plotline

Consolidated decisions and the few items to verify with live network during the build. The stack was
largely fixed by the planning docs (architecture.md, build-spec.md, decision-log D-002/D-007); this
records the rationale and resolves the open technical unknowns.

## R1 — Map rendering + invert wiring (geoAlbersUsa over us-atlas)

**Decision** *(updated during implementation)*: Use `us-atlas` `states-10m.json` (states + nation),
rendered at SVG `viewBox="0 0 975 610"`. **The vendored `us-atlas@3` file ships GEOGRAPHIC (lon/lat)
coordinates, not pre-projected pixels** (verified: bbox ≈ [-179,-14,179,71]). So instead of matching a
fixed `scale(1300).translate([487.5,305])`, `lib/geo.ts` builds a runtime
`geoAlbersUsa().fitSize([975,610], nationFeature)` and uses that SAME instance for `invert()`. This is
simpler and correct; `tests/geo.test.ts` verifies `invert∘project ≈ identity` for CONUS + AK + HI and
that non-US points return null. (The earlier pre-projected note below was the documented assumption;
this is the resolved reality.) Original rationale still holds:

- Draw the state/nation paths directly from the pre-projected coordinates (a `geoPath()` with an
  identity transform, or render the already-projected rings), so no runtime projection cost on paint.
- For the **pin and scoring**, instantiate a matching projection in `lib/geo.ts`:
  `geoAlbersUsa().scale(1300).translate([487.5, 305])`. Then `projection([lon,lat])` lands in the same
  975×610 space as the drawn map, and **`projection.invert([x,y])`** recovers real lon/lat from a pin.
- Pointer → viewBox coords: map `clientX/Y` through `getBoundingClientRect()` into the 975×610 space
  (same pattern the prototypes already use, just with 975×610 instead of 320×200).

**Rationale**: Matching the projection params to us-atlas's pre-projection is what makes `invert()`
correct; mismatch is the classic bug. `geoAlbersUsa` also gives AK/HI insets free and returns `null`
for out-of-US points — satisfying FR-019 (reject non-US placements) with no extra code.

**Alternatives considered**: (a) Raw/unprojected TopoJSON + runtime `fitSize` — more flexible but adds
runtime projection and a second source of truth for the transform; unnecessary. (b) Tile map
(Leaflet/MapLibre) — rejected by constitution VII and architecture.md (tiles = network dep, licensing,
slow load, and no clean invert-to-lonlat at regional scale).

**To verify at build**: pin `us-atlas@^3` and `d3-geo`/`topojson-client` versions; vendor
`states-10m.json` into `public/us-atlas/` (don't fetch a CDN at runtime — basePath + offline). Confirm
AK/HI inset hit areas feel right on a phone.

## R2 — NRHP data source + license (the moat input)

**Decision**: Use the NPS **National Register of Historic Places — Points** dataset (properties < 10
acres are points; the point feature class is what we want for "where"). Primary access via the NPS
ArcGIS Hub / NPS open-data portal as CSV/GeoJSON, or the NPS data-downloads page. Treat as **US
federal government work → public domain**, add a courtesy NPS attribution line.

**Rationale**: Points carry the coordinates we score against; federal public-domain removes licensing
risk (the moat, D-001). "Secure geography" listings are already withheld by NPS — fine, we want
recognizable sites.

**To verify at build (network)** — this is part of the FIRST implementation task, per START-HERE:
- Read the actual license/terms on the chosen item page (not a summary) and record the snapshot
  date/source URL in `data/nrhp/SOURCE.md`.
- Candidate sources found (confirm which exposes a clean CSV with ref #, name, listing date, coords):
  - NPS open-data points: `public-nps.opendata.arcgis.com/datasets/national-register-of-historic-places-points`
  - ArcGIS item (points): `arcgis.com/home/item.html?id=d1073c2945cb4c6793136f51a97bdd8d`
  - NPS data downloads: `nps.gov/subjects/nationalregister/data-downloads.htm`
- Note courtesy attribution wording for NPS.

**Alternatives considered**: Polygons dataset (centroid would need derivation; points are direct);
scraping individual listings (prohibited by constitution V).

## R3 — "When" axis: deriving a defensible target year

**Decision**: Per question, the guessed year is a single year derived in this precedence:
1. A **period-of-significance start year** when present and unambiguous (best for event/era sites).
2. Else the **NRHP listing year** (always present), flagged as "listed" so clue wording can match.
Curation may override with a hand-checked canonical year for marquee sites (e.g. 1776 for
Independence Hall) where listing year would mislead.

**Rationale**: The dataset's dates are mixed (building period vs. event); a deterministic precedence
plus a curation override keeps years fair and correct (constitution V, FR-002).

**To verify at build**: inspect the CSV's actual date columns; record the exact column→year mapping in
the build script; the bank test asserts every shipped question has a non-null, plausible year
(e.g. 1500–current).

## R4 — Fairness / recognizability gate

**Decision**: Two-layer gate in `build-bank.ts`:
- **Hard filters** (always): has public lat/lon; has a name; has a derivable year; not in a secure/
  withheld category.
- **Recognizability signal** (the fairness bar): rank by a fame proxy and keep only the top tier for
  v1. Primary proxy = Wikidata/Wikipedia presence + sitelink/pageview count, joined by NRHP reference
  number (P1 enrichment, but used here as the curation gate). Where the join is unavailable for v1,
  fall back to a curated allowlist of well-known sites to reach the ~300+ target.

**Rationale**: ~100k raw rows are mostly obscure local listings; shipping them unfiltered breaks the
casual-fairness promise (FR-021, SC-009). A fame proxy is the cheapest defensible heuristic.

**To verify at build**: Wikidata SPARQL join feasibility by NRHP ref # (`P649` NRHP reference number is
the expected Wikidata property); decide threshold by eyeballing the resulting bank for fairness.

**Alternatives considered**: pure manual curation (doesn't scale, not repeatable — violates "repeatable
script"); raw pageview API only (rate limits; Wikidata join is cleaner).

## R5 — Daily determinism

**Decision**: Seed a small deterministic PRNG (e.g. mulberry32) from the local calendar date
(`YYYY-MM-DD`), then pick 5 questions from the curated pool balanced across difficulty/era/region and
ordered easy→hard. Same date → same 5, same order, for everyone (FR-011, SC-007). Reset at **local
midnight** (FR-012). Store a per-day "played" record + result in localStorage so reopening shows the
existing result (FR-013).

**Rationale**: Date-seeded selection needs no server and is trivially reproducible/testable.

**Open nuance (resolve in build)**: local-midnight means two players in different timezones can see
different "today" — acceptable and expected for a local-streak game with no server clock. Document it;
do not add a server.

## R6 — Combined control: ring vs. slider

**Decision**: Ship the **pin + radial year ring** as primary (port `combined-control-ring.html`),
with the **at-pin year slider** (`combined-control.html`) kept as a ready fallback behind the same
component interface. Final call by a quick thumb-first phone playtest (D-007). **Replace the
prototypes' pixel-distance scoring (`mi = px * 8.4`) with real haversine on `projection.invert()`.**

**Rationale**: Ring is the signature differentiator; slider de-risks if the ring is fiddly on a phone.
Sharing one component contract makes the swap cheap.

**To verify at build**: ring drag smoothness and hit-target size on a mid-range phone; year readout
legibility inside the ring.

## R7 — Scoring constants

**Decision**: `placePts = round(500 * exp(-distanceMiles / 700))`,
`yearPts = round(500 * exp(-abs(guessYear - trueYear) / 25))`, total capped 1000/question, 5000/round,
never negative. The `700` and `725`→`25` constants are **tunable by playtest**; the exponential shape
is fixed (constitution Tech Constraints).

**Rationale**: Matches decision-log/build-spec; exp decay gives "near-miss still scores, far miss ≈ 0".

**To verify at build**: sanity-curve a few real distances/year-gaps; adjust constants so scores feel
fair (e.g. wrong-coast ≈ low double digits, same-metro ≈ near 500).

## R8 — Sub-path correctness (basePath/assetPrefix)

**Decision**: `next.config.js` sets `output:'export'`, `basePath:'/plotline'`,
`assetPrefix:'/plotline'`. All runtime data/map fetches go through a `lib/basePath.ts` helper that
prefixes `assetPrefix` (so `questions.json` and `states-10m.json` resolve both mounted and standalone).
Verify by serving the export under `/plotline/` AND at root.

**Rationale**: Constitution IV / PLAT-001 — a root assumption silently breaks every asset path once
mounted in the hub.

**To verify at build**: a static-serve smoke test at both `/` and `/plotline/`.

## Resolved unknowns summary

| Unknown | Resolution | Residual verification |
|---|---|---|
| How does invert work with pre-projected us-atlas? | Match `geoAlbersUsa().scale(1300).translate([487.5,305])` | Confirm versions, vendor TopoJSON |
| NRHP CSV source + license | NPS NRHP Points, federal public domain | Read actual terms; snapshot source URL/date |
| Which year does the player guess? | POS-start → listing-year precedence + curation override | Inspect real date columns |
| Fairness bar | Hard filters + Wikidata fame proxy / curated allowlist | SPARQL join by NRHP ref #; tune threshold |
| Daily pick | date-seeded mulberry32, balanced, easy→hard, local midnight | none (unit-tested) |
| Ring vs slider | ring primary, slider fallback, shared contract | phone playtest |
| Decay constants | 700 / 25, tunable | playtest curve |

No remaining blockers for `/speckit-tasks`. All residual items are build-time verifications, with the
NRHP fetch/verify being the first implementation task.
