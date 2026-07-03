---
description: "Task list for Plotline — Daily Where + When History Game"
---

# Tasks: Plotline — Daily Where + When History Game

**Input**: Design documents from `specs/001-plotline-daily-game/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Targeted tests ARE included — the constitution requires question fairness to be TESTED, and
the logic contracts (scoring decay, haversine, daily determinism, share no-leak) specify invariants
that must be verified. Tests are scoped to pure logic + the bank; UI is validated via quickstart, not
full UI TDD.

**Organization**: Tasks are grouped by user story. **Per the build hand-off, the NRHP data pipeline is
Task Group 1** (the first foundational work) — the bank is the moat and must be proven before any UI is
built on its schema.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1/US2/US3/US4; Setup/Foundational/Polish carry no story label
- File paths are relative to repo root

## Path Conventions

Single static web project (Next.js App Router) per plan.md: `app/`, `components/`, `lib/`, `scripts/`,
`public/`, `data/` (build-time inputs, not shipped), `tests/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and the sub-path-correct static shell.

- [X] T001 Initialize Next.js (App Router) + TypeScript project at repo root: `package.json`, `tsconfig.json`, and `next.config.js` with `output:'export'`, `basePath:'/plotline'`, `assetPrefix:'/plotline'`; create the directory tree from plan.md (`app/`, `components/`, `lib/`, `scripts/`, `public/`, `data/nrhp/`, `tests/`).
- [X] T002 [P] Add runtime deps (`d3-geo`, `topojson-client`, `us-atlas`) and dev deps (`vitest`, `@types/d3-geo`, a CSV parser e.g. `csv-parse`) in `package.json`.
- [X] T003 [P] Configure npm scripts (`dev`, `build`, `build:bank`, `test`) and lint/format config at repo root.
- [X] T004 [P] Vendor the public-domain `us-atlas` `states-10m.json` into `public/us-atlas/states-10m.json` (no runtime CDN fetch — basePath + offline).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The NRHP data pipeline (Task Group 1) plus shared pure-logic libs and the static shell —
all blocking prerequisites for every user story.

**⚠️ CRITICAL**: No user story work begins until this phase is complete.

### Task Group 1 — NRHP data pipeline (BUILD FIRST — the moat)

- [X] T005 Acquire the NPS National Register **Points** dataset CSV into `data/nrhp/` (build-time only, not shipped); read and record the actual license/terms + source URL + snapshot date in `data/nrhp/SOURCE.md`, with courtesy NPS attribution (research R2).
- [X] T006 Implement `scripts/build-bank.ts`: parse the NRHP CSV; drop rows without public coordinates or required fields; derive `lat`/`lon`; derive `year` by period-of-significance-start → listing-year precedence with curation override (research R3); apply the fairness gate (hard filters + fame proxy / curated allowlist to reach ≥300, research R4); write a one-line `clue` (no name/year leak) and `significance`; assign `difficulty`/`era`/`region`; emit `public/questions.json` (and optional `public/daily.json`).
- [X] T007 [P] Implement `tests/bank.test.ts` validating `public/questions.json` against `specs/001-plotline-daily-game/contracts/questions.schema.json` plus the extra fairness rules from data-model.md (clue does not contain name/year, plausible year range, unique ids, in-US coords, length ≥ 300). **Fairness-bar assertion (FR-021, constitution V "TESTED"):** the build script MUST emit a per-question `_fameScore` (recognizability signal — e.g. Wikidata sitelink/pageview rank, or allowlist membership) and this test MUST assert every shipped question meets the recognizability threshold, not merely that required fields are present. Strip `_fameScore` from the shipped `questions.json` (build-time only).
- [X] T008 Run `npm run build:bank` and make `tests/bank.test.ts` pass — **gate: `questions.json` proven before any UI** (quickstart step 1).

### Shared foundation (pure logic + shell)

- [X] T009 [P] Implement `lib/basePath.ts` — assetPrefix-aware URL helper so all data/map fetches work mounted at `/plotline` AND standalone.
- [X] T010 [P] Implement `lib/geo.ts` — `geoAlbersUsa().scale(1300).translate([487.5,305])`; `project`, `invert` (→ lon/lat, null if non-US), `haversineMiles`; with `tests/geo.test.ts` asserting `invert(project(x))≈x` and non-US → null (contracts/logic.md, research R1).
- [X] T011 [P] Implement `lib/scoring.ts` — `placePoints`/`yearPoints` (exp decay, clamp 0–500), `scoreQuestion`, `roundTotal`; with `tests/scoring.test.ts` asserting `placePoints(0)=500`, monotonic decay, totals in `[0,1000]`/`[0,5000]`, never negative (contracts/logic.md).
- [X] T012 [P] Implement `lib/bank.ts` — basePath-aware loader for `questions.json` and the `Question` TypeScript type matching the schema.
- [X] T013 Implement `app/layout.tsx` (root layout, mobile viewport meta) and verify `next build` (static export) produces `./out`; smoke-serve at root AND under `/plotline/` with no asset 404s (quickstart step 5).

**Checkpoint**: Bank proven; shared libs + shell ready — user stories can begin.

---

## Phase 3: User Story 1 — Play and complete the daily round (Priority: P1) 🎯 MVP

**Goal**: A visitor lands and plays a full 5-question round — read clue, place pin + set year in one
control, confirm, see a scored educational reveal, reach a total out of 5,000.

**Independent Test**: Load the game, play all 5 questions (pin + year each), see a teaching reveal +
per-axis score after each, and an end screen total out of 5,000 — thumb-operable on mobile.

### Implementation for User Story 1

- [X] T014 [P] [US1] Implement `components/MapBoard.tsx` — render `us-atlas` states + nation at SVG `viewBox="0 0 975 610"` from the vendored TopoJSON; capture pin placement; map pointer → 975×610 space → `lib/geo.invert` → lon/lat; reject placements where `project` is null (non-US, FR-019).
- [X] T015 [US1] Implement `components/CombinedControl.tsx` — pin + radial **year ring** (port `02_design/prototypes/combined-control-ring.html`), thumb-first; single confirm gated until both pin and year exist (FR-003/004/005); keep the at-pin **slider** fallback (`combined-control.html`) behind the same props. **Use real haversine via `lib/geo`, not the prototype's pixel distance.**
- [X] T016 [P] [US1] Implement `components/Reveal.tsx` — show true pin + dashed connector to the guess, animate per-axis points, render `name · year · significance` (FR-009/010).
- [X] T017 [P] [US1] Implement `components/Hint.tsx` — one-line dismissable first-question hint (FR-018).
- [X] T018 [US1] Implement `components/Game.tsx` — orchestrate the 5-question flow (phase: guess → reveal → next), accept a `questions[]` input, wire `lib/scoring` + `lib/geo` for per-question scoring, track running total, advance on confirm/next (depends on T014–T016).
- [X] T019 [US1] Implement `components/ResultCard.tsx` (end-of-round view) — total `/5,000` + per-question recap (share action added in US3).
- [X] T020 [US1] Implement `app/page.tsx` — host `Game` for a round with a simple in-page selection of 5 questions (deterministic daily selection arrives in US2); instant start, no signup/tutorial gate; mount the first-question hint.
- [X] T021 [US1] Validate US1 end-to-end per quickstart step 2 on a mobile viewport (play 5, reveal each, reach total).

**Checkpoint**: A complete, playable round — the MVP — works and is independently testable.

---

## Phase 4: User Story 2 — Deterministic daily round + local streak (Priority: P2)

**Goal**: Same 5 questions for everyone on a given day; finishing advances a locally-persisted streak;
reopening the same day shows the existing result.

**Independent Test**: Fixed `dateKey` → identical ordered 5; finish → streak recorded; reopen same day
→ today's result (not a new puzzle); next-day completion increments streak, a gap resets it.

### Implementation for User Story 2

- [X] T022 [P] [US2] Implement `lib/daily.ts` — `dateKey` (local tz), seeded `mulberry32`, `pickDaily` (exactly 5, balanced across difficulty/era/region, easy→hard), `roundNumber`; with `tests/daily.test.ts` asserting same `dateKey` → identical ordered 5 and no `Date.now()`/`Math.random()` inside (FR-011, SC-007).
- [X] T023 [P] [US2] Implement `lib/storage.ts` — `PlayerProgress` load/save (`plotline:v1`), streak math (consecutive-day increment, gap reset), `alreadyPlayedToday`, history append; safe default on corrupt blob (data-model.md transitions).
- [X] T024 [US2] Wire `app/page.tsx` to `pickDaily(dateKey)`, show current streak, and on completion call `saveDailyResult` (depends on T022, T023, T020).
- [X] T025 [US2] Implement already-played-today behavior in `app/page.tsx` — reopening a completed day shows `todayResult` and a CTA toward practice, not a new puzzle (FR-013). **Edge cases:** mid-round reload restarts the current round from Q1 (no in-progress persistence; streak/daily-played written only on completion); a round already in progress keeps its starting `dateKey` across local midnight.
- [X] T026 [US2] Validate determinism + persistence per quickstart step 4 (two profiles same day; reload; simulated next-day/gap streak).

**Checkpoint**: US1 and US2 both work; daily habit loop functions without a backend.

---

## Phase 5: User Story 3 — Shareable result card (Priority: P2)

**Goal**: After a round, share a compact score-grid card that challenges friends without leaking the
day's answers.

**Independent Test**: Finish a round, trigger share → artifact contains score grid + round number +
total, and NO names/coords/years; uses Web Share API with clipboard fallback.

### Implementation for User Story 3

- [X] T027 [P] [US3] Implement `lib/share.ts` — `buildShareText` (header `Plotline #N — total/5,000` + per-question tier glyphs) and `share()` (Web Share API, clipboard fallback), per contracts/share-card.md.
- [X] T028 [P] [US3] Implement `tests/share.test.ts` — no-leak invariants: output contains no question `name`/`lat`/`lon`/`year` and no answer-encoding URL (FR-017, SC-008).
- [X] T029 [US3] Add a Share action to `components/ResultCard.tsx` wired to `lib/share.share()` (depends on T027, T019).
- [X] T030 [US3] Validate share behavior per quickstart step 4 (share sheet where available; clipboard fallback otherwise).

**Checkpoint**: Daily round is fully shippable — play, daily/streak, and share all work. **v1 P0 ship target reached.**

---

## Phase 6: User Story 4 — Practice mode (Priority: P3) — DEFERRED (P1 fast-follow)

**Goal**: Unlimited random 5-question rounds; does not touch the daily streak/result.

**Independent Test**: Enter practice, play multiple rounds (different random 5 each), confirm daily
streak/result unchanged.

> **Deferred**: not part of the v1 first ship (spec FR-015, constitution scope). Implement only after
> the P0 daily round (US1–US3) ships.

- [X] T031 [US4] Add `pickPractice(bank, rng)` to `lib/daily.ts` and implement `app/practice/page.tsx` hosting `Game` with a fresh random 5; ensure practice never mutates streak/`lastPlayedDate`/`todayResult` (FR-015).
- [X] T032 [US4] Validate practice independence per quickstart step (random 5 each round; daily state untouched).

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Cross-story quality, the playtest decisions, and deploy. (Other P1 fast-follows — photo
enrichment and the `/me` history chart — are out of v1 scope and tracked separately.)

- [X] T033 [P] Implement graceful asset-load degradation — if map/TopoJSON or enrichment fails, fall back to the text clue + core guess rather than failing the round (FR-023).
- [X] T034 Thumb-first phone playtest to decide **ring vs. slider** for `CombinedControl` (D-007); set the chosen default.
- [X] T035 Tune the scoring decay constants (`700` place, `25` year) by playtest so scores feel fair (research R7); update `lib/scoring.ts`.
- [X] T036 [P] Performance sanity per quickstart step 6 — fast cold load (no tiles), smooth ring drag on a mid-range phone, and an **explicitly timed full round** confirming completion within 60–120s (FR-024/SC-005); record the measured time as the manual gate result.
- [X] T037 [P] Accessibility pass on the control and reveal (focus/labels/contrast), mobile-first.
- [X] T038 Run the full quickstart static-export + `/plotline` sub-path dual-serve validation (FR-022, SC-010).
- [X] T039 Deploy prep complete & verified: `npm run build` → `./out`; `scripts/serve-export.mjs` confirms it serves **mounted at `/plotline`** (all routes 200, 0 missing assets, 0 bare `/_next` refs — FR-022/SC-010); `public/thumbnail.svg` (hub card), `deploy/games.json` (registry row), and `DEPLOY.md` (runbook) created. **Remaining = user action** (needs hosting/credentials): upload `./out` to the static host, add the hub URL-map rule + the `games.json` row, re-verify the live mounted path. See `DEPLOY.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies — start immediately.
- **Foundational (Phase 2)**: depends on Setup. **Task Group 1 (T005–T008, the bank) is built and proven first**; shared libs (T009–T013) can proceed alongside but all of Phase 2 BLOCKS user stories.
- **US1 (Phase 3)**: depends on Foundational. The MVP.
- **US2 (Phase 4)**: depends on Foundational; builds on US1's `Game`/`app/page.tsx`.
- **US3 (Phase 5)**: depends on Foundational; builds on US1's `ResultCard`.
- **US4 (Phase 6)**: deferred; depends on US1's `Game`.
- **Polish (Phase 7)**: after the desired user stories (P0 = through US3).

### Within Each Story

- US1: MapBoard + CombinedControl + Reveal + Hint (parallel) → Game → page → validate.
- US2: daily + storage libs (parallel) → wire page → already-played → validate.
- US3: share lib + share test (parallel) → wire ResultCard → validate.

### Parallel Opportunities

- Setup: T002, T003, T004 in parallel after T001.
- Foundational: T007 alongside T006; shared libs T009/T010/T011/T012 in parallel; T013 after the shell exists.
- US1: T014, T016, T017 in parallel; T015 (control) in parallel with map; then T018 (Game) integrates.
- US2: T022 and T023 in parallel. US3: T027 and T028 in parallel.
- Once Foundational is done, US1/US2/US3 could be staffed in parallel, though US2/US3 wire into US1 surfaces.

---

## Parallel Example: Foundational shared libs

```bash
# After the data pipeline gate (T008) — launch the pure-logic libs together:
Task: "Implement lib/basePath.ts (T009)"
Task: "Implement lib/geo.ts + tests/geo.test.ts (T010)"
Task: "Implement lib/scoring.ts + tests/scoring.test.ts (T011)"
Task: "Implement lib/bank.ts loader + Question type (T012)"
```

---

## Implementation Strategy

### MVP First (through User Story 1)

1. Phase 1 Setup.
2. Phase 2 Foundational — **bank first (T005–T008)**, then shared libs/shell.
3. Phase 3 US1 — complete daily round.
4. **STOP and VALIDATE**: play a full round on a phone.

### Incremental Delivery (v1 P0 = US1 → US2 → US3)

1. Setup + Foundational → foundation ready (bank proven).
2. US1 → playable round (MVP).
3. US2 → deterministic daily + streak.
4. US3 → shareable card → **v1 P0 ship**.
5. Then Polish (playtest ring/slider, tune constants, deploy + registry row).
6. P1 fast-follows (practice = US4, photos, `/me` chart) after ship.

---

## Notes

- [P] = different files, no dependencies on incomplete tasks.
- The bank (Task Group 1) is the moat and the biggest unknown — prove `questions.json` before UI.
- Replace the prototypes' pixel-distance scoring with real haversine on inverted lon/lat everywhere.
- Keep to PRD P0; practice/photos/`/me`/difficulty tiers/leaderboard/era packs stay deferred.
- Commit after each task or logical group; stop at any checkpoint to validate a story independently.
