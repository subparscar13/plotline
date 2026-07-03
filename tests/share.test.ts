/** share no-leak invariants (FR-017, SC-008, contracts/share-card.md). */
import { describe, it, expect } from 'vitest';
import { buildShareText } from '../lib/share';
import type { RoundResult } from '../lib/storage';

const result: RoundResult = {
  mode: 'daily',
  dateKey: '2026-06-20',
  roundNumber: 20,
  total: 4310,
  perQuestion: [
    { guessYear: 1902, distanceMiles: 5, yearsOff: 1, placePts: 496, yearPts: 480, total: 976 },
    { guessYear: 1850, distanceMiles: 200, yearsOff: 10, placePts: 374, yearPts: 335, total: 709 },
    { guessYear: 1800, distanceMiles: 1200, yearsOff: 60, placePts: 90, yearPts: 45, total: 135 },
    { guessYear: 1776, distanceMiles: 20, yearsOff: 0, placePts: 486, yearPts: 500, total: 986 },
    { guessYear: 1905, distanceMiles: 8, yearsOff: 2, placePts: 494, yearPts: 460, total: 954 },
  ],
};

describe('buildShareText', () => {
  const text = buildShareText(result);

  it('contains the round number and total but no answers', () => {
    expect(text).toContain('Plotline #20');
    expect(text).toContain('4,310/5,000');
  });

  it('leaks no names, coordinates, or years', () => {
    // Sample answer tokens that must never appear.
    for (const token of ['Alamo', '1836', '-98.4', '29.4', 'Pearl Harbor', '1941']) {
      expect(text).not.toContain(token);
    }
    // No 4-digit years at all beyond the score header digits.
    expect(/\b1[5-9]\d\d\b|\b20[0-2]\d\b/.test(text)).toBe(false);
  });

  it('has one tier row per question', () => {
    const rows = text.split('\n').filter((l) => l.includes('📍'));
    expect(rows).toHaveLength(result.perQuestion.length);
  });
});
