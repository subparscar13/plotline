/**
 * Dual-axis scoring (data-model + contracts/logic.md). Place and year are each
 * worth up to 500 via exponential decay; total 0–1000/question, 0–5000/round,
 * never negative. The 700/25 constants are tunable by playtest; the shape is fixed.
 */
import type { Guess, Question, QuestionScore } from './types';
import { haversineMiles } from './geo';

export const PLACE_DECAY_MI = 700;
export const YEAR_DECAY = 25;
export const MAX_AXIS = 500;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function placePoints(distanceMiles: number): number {
  const d = Math.max(0, distanceMiles);
  return clamp(Math.round(MAX_AXIS * Math.exp(-d / PLACE_DECAY_MI)), 0, MAX_AXIS);
}

export function yearPoints(yearsOff: number): number {
  const y = Math.abs(yearsOff);
  return clamp(Math.round(MAX_AXIS * Math.exp(-y / YEAR_DECAY)), 0, MAX_AXIS);
}

export function scoreQuestion(guess: Guess, q: Question): QuestionScore {
  const distanceMiles = haversineMiles(guess.lon, guess.lat, q.lon, q.lat);
  const yearsOff = Math.abs(guess.year - q.year);
  const placePts = placePoints(distanceMiles);
  const yearPts = yearPoints(yearsOff);
  return { guessYear: guess.year, distanceMiles, yearsOff, placePts, yearPts, total: placePts + yearPts };
}

/**
 * Year-only score for when the map failed to load (FR-023 graceful degradation):
 * the round must stay completable, so place scores 0 and only the year counts.
 */
export function scoreYearOnly(guessYear: number, q: Question): QuestionScore {
  const yearsOff = Math.abs(guessYear - q.year);
  const yearPts = yearPoints(yearsOff);
  return { guessYear, distanceMiles: 0, yearsOff, placePts: 0, yearPts, total: yearPts, noPin: true };
}

export function roundTotal(scores: QuestionScore[]): number {
  return scores.reduce((sum, s) => sum + s.total, 0);
}
