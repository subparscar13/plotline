# Feature Specification: Plotline — Daily Where + When History Game

**Feature Branch**: `001-plotline-daily-game`

**Created**: 2026-06-19

**Status**: Draft

**Input**: User description: "Build Plotline: a daily where + when history game scoped to US history. Core loop: a round is 5 questions, each a text clue about a real American historic site; the player makes one combined guess (pin a US map + set a year) through a single control, then sees a scored, educational reveal; after 5 questions a total out of 5000 and a shareable card. Daily mode (deterministic, with a local streak) plus an unlimited practice mode. Differentiation: US-only, built on the public-domain National Register of Historic Places dataset, a distinctive combined control, and an educational reveal. Out of scope v1: accounts, non-US content, simulation engine, server leaderboard, era packs; practice mode, photos, history chart, difficulty tiers are P1."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play and complete the daily round (Priority: P1)

A first-time visitor lands on the game and, with no signup and no tutorial wall, immediately starts
the day's round. They read a one-line text clue about a real American historic site (e.g. "Where the
Wright brothers made the first powered airplane flight"). In a single combined interaction they drop
a pin on a US map to say *where* and set a year to say *when*, then confirm once. The game reveals the
true location and year with a one-line significance and shows how many points the guess earned, split
into a place score and a year score. This repeats for 5 questions; afterward the player sees a total
out of 5,000 with a per-question recap.

**Why this priority**: This is the entire viable product. Without the play-reveal-score loop over 5
questions there is no game. Everything else (streaks, sharing, practice) layers on top of it.

**Independent Test**: Load the game, play all 5 questions placing a pin and a year on each, confirm
each, observe a teaching reveal and per-axis score after every guess, and reach an end screen showing
a total out of 5,000. Delivers the core "guess where and when, learn the answer" value on its own.

**Acceptance Scenarios**:

1. **Given** a visitor who has never played, **When** they open the game, **Then** the first
   question's clue and the US map are immediately interactive with no signup or tutorial gate (at most
   a single dismissable one-line hint on the first question).
2. **Given** a question is shown, **When** the player places a map pin and sets a year and confirms,
   **Then** both the place and the year are captured in one combined interaction with a single confirm
   that advances — not a separate "submit place" then "submit year".
3. **Given** a confirmed guess, **When** it resolves, **Then** the true location, the true year, and a
   one-line significance are shown, along with a place score and a year score for that question.
4. **Given** the player is mid-question, **When** they have not yet placed a guess, **Then** the
   confirm action is unavailable until a pin and year exist.
5. **Given** all 5 questions are answered, **When** the round ends, **Then** a total out of 5,000 and a
   per-question recap are shown.
6. **Given** any question, **When** the player interacts on a phone using only their thumb, **Then**
   placing the pin and setting the year is comfortably operable without instructions.

---

### User Story 2 - Return for a shared daily puzzle with a streak (Priority: P2)

A returning player opens the game on a new calendar day and gets the same 5 questions everyone else
gets that day, so scores are comparable. Finishing the daily round advances a personal streak that
persists locally. If they reopen the game later the same day, they see their existing result for today
rather than a fresh puzzle.

**Why this priority**: Determinism + streak is the habit/comparison engine that turns a one-time play
into a daily return. It depends on US1 existing but adds the retention loop.

**Independent Test**: Play the daily round to completion, confirm a streak value is recorded; reopen
the same day and confirm today's existing result is shown (not a new puzzle); simulate a new calendar
day and confirm a new set of 5 questions and that the streak reflects consecutive-day play.

**Acceptance Scenarios**:

1. **Given** two players on the same calendar day, **When** each opens the daily round, **Then** both
   receive the identical set of 5 questions in the same order.
2. **Given** a player who already completed today's round, **When** they reopen the game the same day,
   **Then** they see today's result and a path into practice rather than a new daily puzzle.
3. **Given** a player who completed the daily round yesterday, **When** they complete it again today,
   **Then** their streak increases; **When** they skip a day, **Then** the streak resets per the
   streak rule.
4. **Given** a player's best score and streak, **When** they return, **Then** those persist locally
   without any account or login.

---

### User Story 3 - Share a result card (Priority: P2)

After finishing a round, the player can share a compact result card — a score grid and the round
identifier and total out of 5,000 — to challenge friends. The card conveys the outcome without
revealing the day's answers to someone who hasn't played.

**Why this priority**: Sharing is the primary growth loop for a daily game. It depends on a completed
round (US1) and is most valuable alongside the daily mode (US2), but is separable.

**Independent Test**: Complete a round, trigger share, and confirm a result artifact is produced
(via the device share sheet where available, otherwise copied to clipboard) that contains the score
grid, round identifier, and total — and contains no information that reveals unplayed answers.

**Acceptance Scenarios**:

1. **Given** a finished round, **When** the player shares, **Then** a result card with an emoji/score
   grid, the round identifier, and the total out of 5,000 is offered to share or copy.
2. **Given** the share artifact, **When** it is inspected, **Then** it does not contain the day's site
   names, coordinates, or years for questions the recipient hasn't played.
3. **Given** a device without a native share sheet, **When** the player shares, **Then** the card is
   copied to the clipboard as a fallback.

---

### User Story 4 - Keep playing in practice mode (Priority: P3)

A player who wants more than the daily five can play unlimited practice rounds, each a fresh random
set of 5 questions from the bank.

**Why this priority**: Adds depth and replay for engaged players, but the daily round is the v1 ship
target; practice is a fast-follow (P1 in the product plan, lower than the daily-round MVP here).

**Independent Test**: Enter practice mode and play multiple rounds, confirming each round draws a
different random set of 5 and that practice play does not alter the daily streak or daily result.

**Acceptance Scenarios**:

1. **Given** the player chooses practice, **When** a practice round starts, **Then** it presents a
   random 5 questions from the bank.
2. **Given** a completed practice round, **When** the player starts another, **Then** a new random 5
   is drawn.
3. **Given** practice play, **When** it completes, **Then** the daily streak and the daily result are
   unaffected.

---

### Edge Cases

- **Already played today**: reopening the daily round on a day already completed shows today's result
  and a CTA into practice, not a new puzzle.
- **Asset/data load failure**: if map or enrichment assets fail to load, the experience degrades to
  the text clue and core guess rather than breaking.
- **Non-US guess**: the map only accepts placements within US scope (including Alaska and Hawaii);
  placements outside US scope are rejected or not registerable as a guess.
- **Extreme guesses**: a cross-country place miss or a centuries-off year still produces a defined
  (near-zero) score, never an error or a negative total.
- **Mounted vs standalone**: the game functions correctly both at its hub sub-path and when served on
  its own; no asset, data, or map path assumes the site lives at the domain root.
- **Mid-round reload**: v1 does not persist in-progress rounds — reloading mid-round restarts the
  current round from question 1. The daily-played record and streak are written only on round
  completion, so a mid-round reload never corrupts the streak or marks the day played.
- **Local midnight rollover**: the daily puzzle changes at the player's local midnight; a round
  already in progress keeps the `dateKey` it started under and completes as that day's round.

## Requirements *(mandatory)*

### Functional Requirements

**Core loop & content**

- **FR-001**: The system MUST present a round as exactly 5 questions, each shown as a one-line text
  clue describing a real American historic site or event.
- **FR-002**: Every question MUST correspond to a real, verifiable US historic site drawn from the
  curated question bank, with a known true location and a defensible true year.
- **FR-003**: The system MUST let the player make a single combined guess per question — a map
  placement (where) and a year (when) — captured through one combined control with a single confirm
  that advances to the reveal.
- **FR-004**: The combined guess control MUST be operable thumb-first on a phone without instructions.
- **FR-005**: The system MUST prevent confirming a guess until both a map placement and a year are set.

**Scoring**

- **FR-006**: The system MUST score each question out of 1,000 points, split into a place score (up to
  500, decreasing with distance from the true location) and a year score (up to 500, decreasing with
  the number of years away from the true year).
- **FR-007**: Place scoring MUST be based on true geographic distance between the guessed and actual
  locations, such that a near-miss still earns partial points and a far miss approaches zero.
- **FR-008**: A round MUST total out of 5,000 points, and the running total MUST never be negative.

**Reveal (educational payoff)**

- **FR-009**: After each confirmed guess, the system MUST reveal the true location, the true year, and
  a one-line significance for the site, alongside the place and year scores earned.
- **FR-010**: The reveal MUST visually relate the player's guess to the true answer (e.g. showing both
  locations) so the player understands how far off they were on each axis.

**Modes, determinism & persistence**

- **FR-011**: The system MUST offer a daily round that is deterministic by calendar day — every player
  gets the same 5 questions, in the same order, on the same day.
- **FR-012**: The daily round MUST roll over at the player's local midnight.
- **FR-013**: If the daily round for the current day is already completed, the system MUST show that
  day's existing result rather than generating a new daily puzzle, and MUST offer a path into practice.
- **FR-014**: The system MUST persist, locally and anonymously, the player's daily streak, personal
  best score, last-played date, and round history — with no account or login.
- **FR-015** *(P1 — not required for v1 first ship)*: The system SHOULD offer an unlimited practice
  mode that draws a random 5 questions per round and does not affect the daily streak or daily result.
  This is a deferred fast-follow; v1 ships the daily round (US1–US3) without it.

**Sharing**

- **FR-016**: After a completed round, the system MUST let the player share a result card containing a
  score grid, the round identifier, and the total out of 5,000, using the device share sheet where
  available and falling back to clipboard copy.
- **FR-017**: The shareable result card MUST NOT disclose the day's answers (site names, coordinates,
  or years) for questions the recipient has not played.

**Onboarding, scope & resilience**

- **FR-018**: The first interaction for a new visitor MUST be the game itself — no signup wall and no
  tutorial screen; at most one dismissable one-line hint on the first question.
- **FR-019**: All content MUST be US-only in scope, including Alaska and Hawaii; the map MUST not
  accept or score placements outside US scope.
- **FR-020**: The question bank MUST be built only from the public-domain NRHP dataset and other
  openly/CC-licensed sources, with no scraping, and MUST be produced by a repeatable build process.
- **FR-021**: Shipped questions MUST pass a fairness bar — recognizable enough that a casual player is
  not stumped by obscure local listings — enforced by an automated recognizability/quality check, not
  manual selection alone.
- **FR-022**: The game MUST function correctly both mounted at its hub sub-path and served standalone,
  with no path assuming the domain root.
- **FR-023**: If map or enrichment assets fail to load, the system MUST degrade gracefully to the text
  clue and core guess rather than failing the round.
- **FR-024**: A full round MUST be completable within roughly 60–120 seconds of play.

### Key Entities *(include if feature involves data)*

- **Question**: a single playable item — its true location (US coordinates), its true year, the text
  clue shown to the player, a one-line significance for the reveal, the site name, and tagging used for
  selection and balancing (difficulty, era, region). Optionally an image (P1).
- **Question Bank**: the curated, fairness-filtered collection of Questions shipped with the game; the
  source of both daily and practice rounds.
- **Daily Round**: the deterministic selection of 5 Questions for a given calendar day, identical for
  all players that day, with an ordering that eases in and ramps up.
- **Round Result**: the outcome of a completed round — per-question place and year scores, the total
  out of 5,000, and the round identifier used on the share card.
- **Player Progress** (local, anonymous): daily streak, personal best score, last-played date, and
  round history, stored on the player's device.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 70% of visitors who land on the game complete a full 5-question round.
- **SC-002**: At least 15% of completed rounds produce a shared result card.
- **SC-003**: At least 25% of players who finish a daily round return within 7 days.
- **SC-004**: A visitor can go from landing to interacting with the first question in under 5 seconds.
- **SC-005**: A typical round is completed within 60–120 seconds of active play.
- **SC-006**: 100% of shipped questions have a true location, a true year, a one-line significance, and
  pass the fairness bar (no question ships without a teachable reveal).
- **SC-007**: Two different players opening the daily round on the same calendar day receive an
  identical set of 5 questions in the same order, in 100% of cases.
- **SC-008**: A shared result card reveals none of the day's answers — verified to contain no site
  names, coordinates, or years for unplayed questions.
- **SC-009**: The v1 question bank is a quality-first set of fair, recognizable US sites — **locked at
  ~100 for v1 (103 shipped)**. Revised down from ~300 after curation found that (a) auto-generation
  can't meet the fairness/clue-quality bar, and (b) the dataset holds only ~100 genuinely recognizable
  National Historic Landmarks before the fame signal drops to obscure local listings. Quality is the
  moat, so every shipped question is hand-verified for a correct significance year, a non-leaking
  crafted clue, a one-line significance, and a Wikipedia "learn more" link. The Wikidata enrichment
  (`scripts/enrich-wikidata.ts`) provides the fame ranking + date cross-check; the obscure long tail is
  intentionally deferred to a future practice-only difficulty tier.
- **SC-010**: The game is verified to work both mounted at its sub-path and standalone before release.

## Assumptions

- **Combined control concept**: the signature combined where+when interaction uses a "pin + radial
  year ring" as the primary design, with a "pin + at-pin year slider" as the fallback, decided by a
  quick thumb-first phone playtest. (Resolved in planning, D-007.)
- **Daily reset timezone**: the daily puzzle rolls over at the player's local midnight. (PRD open
  question, resolved to local midnight.)
- **Scoring shape and split**: place and year are each worth up to 500, using exponential decay; the
  exact decay constants are tuned by playtest during the build and are not fixed in this spec.
- **Target year per question**: the "when" a player guesses is a single defensible year per site
  (listing year or period-of-significance start), decided per question during bank curation.
- **Fairness signal**: recognizability is judged using an external fame signal (e.g. cross-reference
  to openly licensed encyclopedic data) plus presence of required fields; the exact threshold is a
  curation heuristic tuned during the bank build.
- **Bank size**: v1 targets ~300+ curated sites; the full ~100k NRHP dataset is a long-tail source for
  later practice/difficulty depth, not all shipped.
- **Priorities vs product plan**: practice mode, photo enrichment, a history chart, and surfaced
  difficulty tiers are P1 fast-follows; the text-clue daily round (US1–US3) is the v1 ship target.
- **No accounts / no backend**: all comparison happens via shared cards; all progress is local and
  anonymous. A server-authoritative leaderboard is explicitly out of scope for v1.
- **Connectivity**: players load the game over the internet once; the round itself does not depend on
  live network calls after load.
