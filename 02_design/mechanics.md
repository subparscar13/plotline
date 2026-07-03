# Game Design / Mechanics — Plotline (working name)

How the game actually plays. Derived from `../decision-log.md` (D-002, D-004, D-006, D-007).

## Core loop

1. **Land → play.** No signup, no tutorial. The daily round (or a practice round) starts immediately; a 1-line "how it works" overlays the first question only.
2. **Question (×5).** A US historic site/event is presented as a **text clue** (P0), with a **photo** when clean rights exist (P1). Example clue: *"Where the Wright brothers made the first powered airplane flight."*
3. **Answer in one combined gesture (the signature interaction — D-007):** the player marks **where** on a US map **and when** on a timeline, as a single fluid control rather than two separate steps.
4. **Reveal (educational payoff — D-006):** the map flies to the true location, the year resolves, and a card shows **name · year · one-line significance**. Score for this question animates in (place points + year points).
5. **After 5:** total score out of **5,000**, a per-question recap, and a **shareable result card** (emoji/score grid, "Plotline #123 — 4,310/5,000"). Daily round updates the streak.

Run length target: **60–120 seconds.**

## The randomized premise

- **Daily mode:** one deterministic seed per calendar day → the same 5 questions for everyone (enables comparison/streaks/sharing). Difficulty curve within the 5: ease in, ramp up.
- **Practice mode:** a fresh random 5 from the bank each time (replay/depth), drawn from the player's chosen difficulty if we expose tiers.
- **Variety source:** the curated NRHP question bank (target several hundred fair, recognizable sites for v1; the full ~100k is the long tail for practice/tiers).

## Win / fail condition

No hard fail — it's a **score-maximization** game. The legible, brag-worthy stake is **points out of 5,000** plus the **daily streak**. "Can you beat my Plotline today?" is the implicit challenge baked into the share card.

## Scoring model

- **Per question: 1,000 max** = **place (up to 500) + year (up to 500)** (split is tunable).
- **Place:** exponential decay on great-circle distance from the true point — exact hit ≈ 500, near-miss still scores, cross-country ≈ 0. (GeoGuessr-style.)
- **Year:** decay on |guess − true year| — exact ≈ 500, within a few years near-full, decreasing with a band that's forgiving for older/fuzzier dates.
- **Round: 5,000 max.** No time pressure on score in v1 (keep it relaxed/learnable); a speed/streak bonus is a P2 idea.

## The signature interaction (D-007) — concepts to prototype

The hero differentiator. Goal: place + year feel like **one tactile action**, not TimeGuessr's pin-then-slider. Candidates to mock up and test:

- **Pin-then-dial:** tap the map to drop the pin; a compact **year dial/scrubber appears at the pin** so your eyes never leave your guess. One spot, two values.
- **Time-framed map:** a **year scrubber frames the map**; as you scrub, subtle era cues shift; you place the pin and the current scrubber value is your year — committed in one motion.
- **Drag-through-time marker:** drag a single marker on the map; a radial year ring around it sets the year before release.

**Recommendation:** prototype **pin-then-dial** first (simplest to make feel like one gesture, mobile-friendly). Validate with a quick interactive mockup before the build spec locks. Must work thumb-first on a phone (viral-mechanics: works on a phone).

## Feedback & stats model

- **In-round:** immediate per-question reveal with both axes scored — no hidden information about *why* you lost points (avoids the studio's known friction).
- **End-of-round:** total, per-question breakdown, shareable card.
- **Persistence (anonymous, local):** daily streak, personal best, history chart (à la GeoSports `/me`). No account in v1.

## Open mechanics questions

- Exact place/year point split and decay constants (tune in build).
- Daily reset timezone (likely local midnight; confirm).
- Whether practice mode exposes explicit difficulty tiers in v1 or just random.
- Map tech/interaction feasibility for the combined control on mobile (prototype answers this).
