# Implementation Plan: Plotline — Daily Where + When History Game

**Branch**: `001-plotline-daily-game` | **Date**: 2026-06-19 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-plotline-daily-game/spec.md`

## Summary

Plotline is a static, client-only daily game: each round is 5 text-clue questions about real US NRHP
sites; the player makes one combined guess (map pin + year) via a custom SVG control, gets a scored
educational reveal, and finishes with a total out of 5,000 and a shareable card. Technical approach:
**Next.js App Router with static export** mounted at the `/plotline` sub-path, **d3-geo
`geoAlbersUsa`** over public-domain `us-atlas` TopoJSON for the map (no tiles — `projection.invert()`
gives real lon/lat for **haversine** scoring), a **custom SVG combined control** (pin + radial year
ring primary, at-pin slider fallback), `localStorage` for anonymous streak/best/history, and a
**build-time data pipeline** (`scripts/build-bank.ts`) that turns the raw NRHP point CSV into a
curated, fairness-filtered `public/questions.json`. The data pipeline is built and proven first.

## Technical Context

**Language/Version**: TypeScript 5.x; Node.js 20+ for build/scripts; React 19 (Next.js App Router).

**Primary Dependencies**: Next.js (static export, `output: 'export'`); `d3-geo` (geoAlbersUsa,
projection.invert) + `d3-geo` path generation; `topojson-client` (decode TopoJSON to GeoJSON);
`us-atlas` (public-domain US TopoJSON, states + nation). Build script: a CSV parser
(`csv-parse`/`papaparse`) and, optionally for the P1 fame join, a Wikidata SPARQL/REST fetch. No UI
component libraries; the combined control is hand-built SVG.

**Storage**: Client `localStorage` only (anonymous): `streak`, `lastPlayedDate`, `bestScore`,
`history[]`, daily-played record. Game content is static `public/questions.json` (+ optional
`public/daily.json`). No database, no server.

**Testing**: Vitest for unit/logic (scoring decay, haversine, daily deterministic seed, bank
fairness/schema validation). A lightweight component test for the combined control's
guess-capture/confirm-gating. End-to-end (Playwright) is optional/deferred — keep the test surface
focused on the moat (bank correctness) and the scoring/daily logic.

**Target Platform**: Modern mobile and desktop browsers (mobile-first). Static hosting (object
storage/CDN) behind the hub URL-map. Works offline after first load.

**Project Type**: Web — single static frontend project plus a Node build script. No backend tier.

**Performance Goals**: Fast cold load — no map tiles, no heavy mapping lib; small initial bundle and a
small `questions.json`. Time-to-first-interaction < 5s (SC-004); a full round playable in 60–120s
(SC-005); smooth (≥ ~50fps) drag on the year ring on a mid-range phone.

**Constraints**: `basePath`/`assetPrefix` = `/plotline`; every asset/data/map/image fetch
basePath-aware (works mounted AND standalone). No accounts, no backend, no tile provider. US-only map
scope (CONUS + AK/HI insets) — non-US points rejected by `geoAlbersUsa`. Share artifact must not leak
the day's answers. Shipped questions only from public-domain NRHP + openly/CC-licensed sources; no
scraping.

**Scale/Scope**: v1 bank ~300+ curated, fairness-passing sites (raw ~100k NRHP processed at build
time, never shipped). ~3 v1 routes (`/` daily; result/share is a view; `/practice` + `/me` are P1).
Single-player, single static deploy.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Plan compliance | Status |
|---|-----------|-----------------|--------|
| I | Static-First, No Backend, No Accounts | Static export; data as JSON; state in localStorage; zero server/auth | ✅ PASS |
| II | Instant Start | `/` route loads straight into Q1; at most one dismissable one-line hint; no signup/tutorial gate | ✅ PASS |
| III | Mobile-First, Thumb-First | Custom SVG control sized for thumb; mobile-first layout; ring-vs-slider chosen by phone playtest | ✅ PASS |
| IV | Sub-Path Native (/plotline) | `basePath`/`assetPrefix` = `/plotline`; basePath-aware fetch helper for questions.json + TopoJSON; verified mounted + standalone | ✅ PASS |
| V | Data Integrity & Question Fairness | `build-bank.ts` filters to public coords + required fields, applies fame/recognizability gate; fairness/schema enforced by automated tests | ✅ PASS |
| VI | Every Question Teaches | Reveal renders name · year · significance every question; bank validation rejects any question missing significance | ✅ PASS |
| VII | Performance Budget | d3-geo vector map, no tiles; small JSON; no heavy deps on critical path | ✅ PASS |
| VIII | Decoupled Independent Build | Own repo/deploy; only shared touchpoints are the hub route + analytics; `games.json` row at deploy | ✅ PASS |
| — | Tech constraints (haversine not pixels; exp decay; local-midnight reset; ring primary/slider fallback) | All carried into lib/scoring + lib/geo + lib/daily; prototypes' pixel distance explicitly replaced with haversine on inverted lon/lat | ✅ PASS |

**Result: PASS — no violations, Complexity Tracking not required.** P1/P2 features (practice, photos,
`/me`, difficulty tiers, leaderboard, era packs) are explicitly out of the v1 build order; pulling any
into v1 would be a deviation requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-plotline-daily-game/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (question schema, scoring contract, share-card contract)
└── tasks.md             # Phase 2 output (/speckit-tasks — not created here)
```

### Source Code (repository root)

```text
next.config.js              # output:'export', basePath/assetPrefix='/plotline'
package.json                # deps + scripts (dev, build, build:bank, test)
tsconfig.json

app/
├── layout.tsx              # root layout, mobile viewport, base shell
├── page.tsx                # '/' daily round (the P0 game; client component host)
├── practice/page.tsx       # P1 — practice mode (deferred)
└── me/page.tsx             # P1 — history chart (deferred)

components/
├── Game.tsx                # round orchestrator: question flow, phase state, running total
├── MapBoard.tsx            # geoAlbersUsa render of us-atlas; pin placement; invert→lon/lat
├── CombinedControl.tsx     # signature pin + radial year ring (slider fallback variant)
├── Reveal.tsx              # educational reveal: true pin + connector, per-axis points, name·year·sig
├── ResultCard.tsx          # end-of-round total + recap + shareable card (no answer leak)
└── Hint.tsx                # one-line dismissable first-question hint

lib/
├── geo.ts                  # projection setup, invert helper, haversine(distanceMiles)
├── scoring.ts              # placePts/yearPts (exp decay), round/question totals
├── daily.ts                # date→deterministic seed→pick 5 (balanced, easy→hard)
├── bank.ts                 # basePath-aware load + types for questions.json
├── storage.ts              # localStorage: streak, lastPlayedDate, bestScore, history[]
├── share.ts                # build result card text/grid; Web Share API + clipboard fallback
└── basePath.ts             # asset/data URL helper (assetPrefix-aware)

public/
├── questions.json          # generated bank (committed artifact)
├── daily.json              # optional curated daily pool (generated)
└── us-atlas/states-10m.json# public-domain US TopoJSON (vendored)

scripts/
└── build-bank.ts           # NRHP CSV → filter → derive year → (P1) fame join → clue/sig/tags → questions.json

data/                       # build-time inputs (NOT shipped to client)
└── nrhp/                   # raw NPS NRHP point CSV + any join sources

tests/
├── scoring.test.ts         # decay curves, haversine, totals/bounds (non-negative)
├── daily.test.ts           # determinism: same date → same 5, same order, for all
└── bank.test.ts            # schema + fairness gate: coords, year, significance, recognizability
```

**Structure Decision**: Single static web project (Next.js App Router). UI in `app/` + `components/`,
pure logic in `lib/` (so scoring/daily/geo/bank are unit-testable without the DOM), the data pipeline
isolated in `scripts/` with raw inputs in a non-shipped `data/`, and generated artifacts in `public/`.
This keeps the moat (the bank + its tests) and the deterministic game logic decoupled from the React
view, and keeps every shippable asset under `public/` behind the basePath helper.
