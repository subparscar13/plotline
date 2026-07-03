# Logic Contracts — geo, scoring, daily

Pure functions in `lib/` with no DOM dependency, so each is unit-testable. Signatures are the contract;
implementation may differ in detail but must preserve the stated invariants.

## geo (`lib/geo.ts`)

```ts
// Projection MUST match us-atlas states-10m pre-projection (research R1).
const projection = geoAlbersUsa().scale(1300).translate([487.5, 305]); // 975×610 viewport

project(lon: number, lat: number): [number, number] | null   // null if outside US
invert(x: number, y: number): [number, number] | null         // [lon, lat] from a pin in 975×610 space
haversineMiles(aLon: number, aLat: number, bLon: number, bLat: number): number  // great-circle, miles
```

**Invariants**
- `invert(project(lon,lat)) ≈ [lon,lat]` within floating tolerance for in-US points.
- `project` returns `null` for non-US points (used to reject placements, FR-019).
- `haversineMiles` is symmetric, ≥ 0, and 0 for identical points.

## scoring (`lib/scoring.ts`)

```ts
placePoints(distanceMiles: number): number   // round(500 * exp(-distanceMiles / 700)), clamped 0..500
yearPoints(yearsOff: number): number          // round(500 * exp(-Math.abs(yearsOff) / 25)), clamped 0..500
scoreQuestion(guess, question): { distanceMiles, yearsOff, placePts, yearPts, total } // total 0..1000
roundTotal(scores: QuestionScore[]): number   // sum, 0..5000
```

**Invariants**
- `placePoints(0) === 500`, `yearPoints(0) === 500`; both decrease monotonically; both → ~0 for large input; never negative.
- `total === placePts + yearPts`, `0 ≤ total ≤ 1000`.
- `roundTotal` of 5 questions ∈ `[0, 5000]`, never negative.
- Constants `700` and `25` are tunable; the exponential shape is fixed.

## daily (`lib/daily.ts`)

```ts
dateKey(localDate: Date): string                       // 'YYYY-MM-DD' in local tz
pickDaily(bank: Question[], dateKey: string): Question[] // exactly 5, deterministic, balanced, easy→hard
roundNumber(dateKey: string): number                    // "Plotline #N" index from a launch epoch
pickPractice(bank: Question[], rng): Question[]          // exactly 5 random (P1)
```

**Invariants**
- `pickDaily(bank, k)` returns the SAME 5 questions in the SAME order for the same `(bank, k)` — pure,
  seeded only by `k` (SC-007). No `Date.now()`/`Math.random()` inside.
- Returns exactly 5 distinct questions; ordered non-decreasing by difficulty (easy→hard).
- `roundNumber` is monotonic by date and identical for all players on a given `dateKey`.

## storage (`lib/storage.ts`)

```ts
load(): PlayerProgress           // safe default on missing/corrupt blob
saveDailyResult(result): void    // updates streak/best/history/todayResult per data-model transitions
alreadyPlayedToday(dateKey): boolean
```

**Invariants**
- Practice results never mutate streak/lastPlayedDate/todayResult (FR-015).
- Streak increments only on consecutive calendar days; resets to 1 on a gap.
- Corrupt storage degrades to a fresh anonymous player, never throws to the UI.
