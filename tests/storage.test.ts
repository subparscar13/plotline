/** persistence/streak transitions (data-model.md). Uses an in-memory localStorage shim. */
import { describe, it, expect, beforeEach } from 'vitest';
import { load, saveDailyResult, alreadyPlayedToday, recordPracticeBest, type RoundResult } from '../lib/storage';

class MemStorage {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  clear() {
    this.m.clear();
  }
}

function result(dateKey: string, total: number, roundNumber = 1): RoundResult {
  return { mode: 'daily', dateKey, roundNumber, total, perQuestion: [] };
}

beforeEach(() => {
  (globalThis as any).localStorage = new MemStorage();
});

describe('saveDailyResult', () => {
  it('starts a streak at 1 and records best/history', () => {
    const p = saveDailyResult(result('2026-06-20', 4000));
    expect(p.streak).toBe(1);
    expect(p.bestScore).toBe(4000);
    expect(p.history).toHaveLength(1);
    expect(alreadyPlayedToday('2026-06-20')).toBe(true);
  });

  it('increments on consecutive days and updates best', () => {
    saveDailyResult(result('2026-06-20', 4000));
    const p = saveDailyResult(result('2026-06-21', 4500));
    expect(p.streak).toBe(2);
    expect(p.bestScore).toBe(4500);
  });

  it('resets to 1 after a skipped day', () => {
    saveDailyResult(result('2026-06-20', 4000));
    const p = saveDailyResult(result('2026-06-22', 3000));
    expect(p.streak).toBe(1);
    expect(p.bestScore).toBe(4000); // best unchanged by a lower score
  });

  it('does not double-count replaying the same day', () => {
    saveDailyResult(result('2026-06-20', 4000));
    const p = saveDailyResult(result('2026-06-20', 4200));
    expect(p.streak).toBe(1);
  });
});

describe('practice', () => {
  it('never mutates the daily streak — or the daily best (FR-015)', () => {
    saveDailyResult(result('2026-06-20', 4000));
    const p = recordPracticeBest(5000);
    expect(p.streak).toBe(1);
    expect(p.lastPlayedDate).toBe('2026-06-20');
    expect(p.bestScore).toBe(4000); // daily best untouched by practice
    expect(p.bestPractice).toBe(5000);
  });
});

describe('load', () => {
  it('returns a safe default when storage is empty', () => {
    const p = load();
    expect(p.streak).toBe(0);
    expect(p.lastPlayedDate).toBeNull();
  });
});
