# Quickstart & Validation — Plotline

How to run the project and prove the feature works end-to-end. Implementation detail lives in
`tasks.md` and the code; this is the run/validate guide. Contracts referenced:
[logic.md](./contracts/logic.md), [questions.schema.json](./contracts/questions.schema.json),
[share-card.md](./contracts/share-card.md). Entities: [data-model.md](./data-model.md).

## Prerequisites

- Node.js 20+, npm.
- (For the bank build) the raw NRHP point CSV placed in `data/nrhp/` with its source/license recorded
  in `data/nrhp/SOURCE.md` (see research R2). Build-time only; never shipped.

## Setup

```bash
npm install
```

## 1. Build the question bank FIRST (the moat)

```bash
npm run build:bank        # runs scripts/build-bank.ts → public/questions.json
npm test -- bank          # validates questions.json against the schema + fairness rules
```

**Expected**: `public/questions.json` exists; `tests/bank.test.ts` passes — every question has
coords/year/significance, no clue leaks name/year, difficulty/era/region valid, ids unique, and
length ≥ 300 (SC-009). This gate must pass before building the UI on top of the schema.

## 2. Run the game locally

```bash
npm run dev               # Next.js dev server
```

Open the dev URL. **Validate the daily round (US1 / FR-001–FR-010):**
- The first question's clue + US map are immediately interactive — no signup/tutorial gate (at most one
  dismissable hint). (FR-018, SC-004)
- Drop a pin and set a year in one combined control; confirm is disabled until both exist (FR-003/005).
- Confirm → reveal shows true location, true year, one-line significance, and place + year points
  (FR-009/010).
- After 5 questions, an end screen shows a total out of 5,000 + per-question recap.
- On a phone (or device emulation), the control is comfortably thumb-operable (FR-004).

## 3. Validate logic via unit tests

```bash
npm test                  # all unit tests
```

**Expected** (per [logic.md](./contracts/logic.md)):
- `scoring.test.ts`: `placePoints(0)=500`, `yearPoints(0)=500`, monotonic decay, totals in `[0,1000]`,
  round total in `[0,5000]`, never negative.
- `daily.test.ts`: same `dateKey` → identical ordered 5; exactly 5 distinct; easy→hard ordering.
- `bank.test.ts`: schema + fairness gate (from step 1).

## 4. Validate determinism, persistence, share (US2 / US3)

- **Determinism (SC-007)**: with a fixed `dateKey`, `pickDaily` returns the same 5 in the same order
  (unit-tested) — and two browser profiles on the same day see the same puzzle.
- **Already-played (FR-013)**: finish today's round, reload → today's result shows, not a new puzzle;
  a CTA into practice is present.
- **Streak/best (FR-014)**: completion records streak + best in `localStorage` (`plotline:v1`);
  simulating a next-day completion increments the streak; a skipped day resets it.
- **Share no-leak (FR-017, SC-008)**: trigger share; confirm the produced text matches the
  [share-card contract](./contracts/share-card.md) and contains no name/coords/year and no
  answer-encoding URL. On a device without `navigator.share`, it copies to clipboard.

## 5. Validate static export + sub-path (FR-022, SC-010)

```bash
npm run build             # next build (output:'export') → ./out
npx serve out             # serve at domain root → game works standalone
# then serve such that the app is reachable under /plotline/ and confirm:
#   - all assets, questions.json, and the TopoJSON load (basePath/assetPrefix honored)
#   - no 404s from root-assumed paths
```

**Expected**: identical behavior mounted at `/plotline/` and standalone at `/`. No console 404s for
`questions.json`, `us-atlas/states-10m.json`, or bundles.

## 6. Performance sanity (SC-004/SC-005, constitution VII)

- Cold load is fast: no tile/network map dependency; `questions.json` small; year-ring drag is smooth
  on a mid-range phone.
- A full round is completable in 60–120 seconds.

## Deploy (post-validation)

- Deploy `./out` to the static host behind the hub URL-map (PLAT-001).
- Add the `games.json` registry row (slug `/plotline`, title, blurb, thumbnail, origin).
- Re-verify the live mounted path serves the game and assets correctly.
