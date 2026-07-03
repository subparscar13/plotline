/** scoring invariants (contracts/logic.md). */
import { describe, it, expect } from 'vitest';
import { placePoints, yearPoints, scoreQuestion, scoreYearOnly, roundTotal, MAX_AXIS } from '../lib/scoring';
import type { Question } from '../lib/types';

const q: Question = {
  id: 'x',
  name: 'Test',
  lat: 38.9,
  lon: -77.0,
  year: 1900,
  clue: 'c',
  significance: 's',
  difficulty: 1,
  era: 'e',
  region: 'r',
};

describe('placePoints / yearPoints', () => {
  it('award the max for a perfect hit', () => {
    expect(placePoints(0)).toBe(500);
    expect(yearPoints(0)).toBe(500);
  });
  it('decay monotonically and stay within [0, 500]', () => {
    expect(placePoints(50)).toBeGreaterThan(placePoints(300));
    expect(placePoints(300)).toBeGreaterThan(placePoints(2000));
    expect(yearPoints(5)).toBeGreaterThan(yearPoints(40));
    for (const d of [0, 10, 100, 1000, 10000]) {
      expect(placePoints(d)).toBeGreaterThanOrEqual(0);
      expect(placePoints(d)).toBeLessThanOrEqual(MAX_AXIS);
    }
  });
  it('treat year direction symmetrically', () => {
    expect(yearPoints(-30)).toBe(yearPoints(30));
  });
});

describe('scoreQuestion / roundTotal', () => {
  it('gives ~1000 for an exact guess', () => {
    const s = scoreQuestion({ lon: q.lon, lat: q.lat, year: q.year }, q);
    expect(s.placePts).toBe(500);
    expect(s.yearPts).toBe(500);
    expect(s.total).toBe(1000);
  });
  it('keeps totals in [0,1000] / [0,5000] and never negative', () => {
    const bad = scoreQuestion({ lon: -70, lat: 24, year: 1500 }, q);
    expect(bad.total).toBeGreaterThanOrEqual(0);
    expect(bad.total).toBeLessThanOrEqual(1000);
    const perfectRound = Array.from({ length: 5 }, () =>
      scoreQuestion({ lon: q.lon, lat: q.lat, year: q.year }, q)
    );
    expect(roundTotal(perfectRound)).toBe(5000);
    expect(roundTotal([])).toBe(0);
  });
  it('scoreYearOnly (map-failure degradation) zeroes place and flags noPin', () => {
    const s = scoreYearOnly(q.year, q);
    expect(s.placePts).toBe(0);
    expect(s.yearPts).toBe(500);
    expect(s.total).toBe(500);
    expect(s.noPin).toBe(true);
  });
});
