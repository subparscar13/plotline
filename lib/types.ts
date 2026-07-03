/** Shared domain types for Plotline. */

/** A single playable question, as shipped in public/questions.json. */
export interface Question {
  /** Stable unique id — the NRHP reference number. */
  id: string;
  /** Site name shown in the reveal. */
  name: string;
  /** Latitude (US bounds incl. AK/HI). */
  lat: number;
  /** Longitude (US bounds incl. AK/HI). */
  lon: number;
  /** The true year the player guesses (historical significance year). */
  year: number;
  /** One-line text prompt; never contains the name or the year. */
  clue: string;
  /** One-line "why it matters" for the educational reveal. */
  significance: string;
  /** Difficulty tier: 1 = easy/most recognizable, 3 = hard. */
  difficulty: 1 | 2 | 3;
  /** Coarse era tag for daily balance. */
  era: string;
  /** Coarse US region tag for daily balance. */
  region: string;
  /** Optional image (P1; basePath-aware). Absent in v1 P0. */
  image?: string;
  /** Optional "learn more" Wikipedia URL (from the Wikidata join). */
  wiki?: string;
}

/** A player's guess for one question. */
export interface Guess {
  lon: number;
  lat: number;
  year: number;
}

/** Derived score for one answered question. */
export interface QuestionScore {
  /** The year the player guessed (for the review screen). */
  guessYear: number;
  distanceMiles: number;
  yearsOff: number;
  placePts: number;
  yearPts: number;
  total: number;
  /** True when the map failed to load and the guess was year-only (FR-023 degradation). */
  noPin?: boolean;
}
