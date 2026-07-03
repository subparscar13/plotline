# Reference Teardown — Plotline (working name)

Modeled on two references: **GeoSports** (the loop/feel the user asked for) and **TimeGuessr** (the where+when mechanic and the direct competitor to beat).

## The reference game(s)

- **GeoSports** — daily sports-geography game (geosports.app). Spread in 2026. Core loop: **5 questions/day**, read a prompt → **tap the globe** where it happened → distance-scored, no submit button, streaks at `/me`. Session: **60–90 seconds**. The hook: dead-simple tap, instant, brag-worthy daily score.
- **TimeGuessr** — the where+when leader (timeguessr.com). Core loop: see a **historic photo** → **pin the place + guess the year** → combined distance + years-off score over a fixed set of rounds. Session: a few minutes. The hook: "I recognize this!" + nostalgia of old photos.

## Core loop we inherit

1. Show a prompt (a US historic site/event).
2. Player marks **where** (pin on a US map) **and when** (year on a timeline).
3. Reveal the real location + year; score = distance points + years-off points.
4. Repeat ×5; end on a total score + shareable card.

## What makes them work (cross-check vs. shared/viral-mechanics.md)

- One-sentence pitch ✓ · Instant start, no signup ✓ · Daily/randomized premise ✓ · Clear stake (score out of max) ✓ · Short session ✓ · Shareable result artifact ✓ · Implicit "can you do better?" challenge ✓

## Known frustrations (our differentiation openings)

- **TimeGuessr tests photo recognition, not knowledge** — you're guessing the photo, not *where American history happened*. → We test knowledge of real, named sites.
- **Global breadth = shallow** in any one history. → We go deep on US.
- **AI-scene competitors feel inauthentic.** → We use real, verifiable NRHP landmarks.
- **No educational payoff** — the reveal just shows the answer. → Our reveal teaches (name, year, one-line significance).
- **Interchangeable GeoGuessr-clone UIs.** → Distinctive UI is an explicit differentiator (decision-log D-007).

## What we keep / change / drop

| Element | Keep / Change / Drop | Why |
|---|---|---|
| 5 questions per round | **Keep** | User requirement; matches GeoSports' proven 5/day |
| Tap/pin "where" on a map | **Keep** (US map, not globe) | The satisfying core gesture; scope to US |
| Guess "when" on a timeline | **Keep** | The history moat GeoSports lacks; parity with TimeGuessr |
| Photo-as-prompt | **Change → real sites / clue-first** | Test knowledge, not image recognition; leans on clean NRHP text (D-004) |
| Global content | **Change → US-only** | The niche is the moat (D-001) |
| Generic GeoGuessr UI | **Change → distinctive UI** | Third differentiator per user (D-007) |
| Plain answer reveal | **Change → educational reveal** | Adds value + classroom angle (D-001 option B) |
| Accounts/login wall | **Drop** | Viral-mechanics: never gate the first play |
