/** daily determinism (FR-011, SC-007) + round numbering. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { pickDaily, roundNumber, ROUND_SIZE } from '../lib/daily';
import type { Question } from '../lib/types';

const bank = JSON.parse(readFileSync(join(process.cwd(), 'public', 'questions.json'), 'utf8')) as Question[];

describe('pickDaily', () => {
  it('is deterministic: same dateKey → identical ordered selection', () => {
    const a = pickDaily(bank, '2026-06-20').map((q) => q.id);
    const b = pickDaily(bank, '2026-06-20').map((q) => q.id);
    expect(a).toEqual(b);
  });

  it('returns exactly ROUND_SIZE distinct questions ordered easy→hard', () => {
    const picked = pickDaily(bank, '2026-07-04');
    expect(picked).toHaveLength(ROUND_SIZE);
    expect(new Set(picked.map((q) => q.id)).size).toBe(ROUND_SIZE);
    for (let i = 1; i < picked.length; i++) {
      expect(picked[i].difficulty).toBeGreaterThanOrEqual(picked[i - 1].difficulty);
    }
  });

  it('varies across days', () => {
    const days = ['2026-06-20', '2026-06-21', '2026-06-22', '2026-06-23', '2026-06-24'];
    const sigs = new Set(days.map((d) => pickDaily(bank, d).map((q) => q.id).join(',')));
    expect(sigs.size).toBeGreaterThan(1);
  });

  it('is stable under bank edits: removing a non-picked question leaves the day unchanged (SC-007 across deploys)', () => {
    const key = '2026-07-04';
    const picked = new Set(pickDaily(bank, key).map((q) => q.id));
    const notPicked = bank.find((q) => !picked.has(q.id))!;
    const smaller = bank.filter((q) => q.id !== notPicked.id);
    expect(pickDaily(smaller, key).map((q) => q.id)).toEqual(pickDaily(bank, key).map((q) => q.id));
  });

  it('never deals an all-hard day (difficulty floor)', () => {
    for (let i = 0; i < 120; i++) {
      const d = new Date(2026, 5, 1 + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const diffs = pickDaily(bank, key).map((q) => q.difficulty);
      expect(diffs.some((x) => x < 3), `${key} dealt ${diffs.join('')}`).toBe(true);
    }
  });
});

describe('roundNumber', () => {
  it('is 1 at the epoch and monotonic by date', () => {
    expect(roundNumber('2026-06-01')).toBe(1);
    expect(roundNumber('2026-06-20')).toBe(20);
    expect(roundNumber('2026-06-21')).toBeGreaterThan(roundNumber('2026-06-20'));
  });
});
