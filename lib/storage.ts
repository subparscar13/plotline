/**
 * Anonymous local persistence (data-model.md). No accounts. In-progress rounds
 * are NOT persisted — streak/lastPlayedDate/todayResult are written only on
 * completion, so a mid-round reload can never corrupt the streak (spec edge case).
 */
import type { QuestionScore } from './types';
import { dateKey } from './daily';

export interface RoundResult {
  mode: 'daily' | 'practice';
  dateKey: string;
  roundNumber: number;
  perQuestion: QuestionScore[];
  total: number;
}

export interface PlayerProgress {
  streak: number;
  lastPlayedDate: string | null;
  /** Best DAILY round score. Practice never touches it (kept separate for honest streak bragging). */
  bestScore: number;
  /** Best PRACTICE round score. */
  bestPractice: number;
  history: { dateKey: string; total: number }[];
  todayResult: RoundResult | null;
}

const KEY = 'plotline:v1';
const DEFAULT: PlayerProgress = {
  streak: 0,
  lastPlayedDate: null,
  bestScore: 0,
  bestPractice: 0,
  history: [],
  todayResult: null,
};

function hasLS(): boolean {
  return typeof globalThis !== 'undefined' && typeof (globalThis as any).localStorage !== 'undefined';
}

export function load(): PlayerProgress {
  if (!hasLS()) return { ...DEFAULT };
  try {
    const raw = (globalThis as any).localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT };
  }
}

function persist(p: PlayerProgress): void {
  if (!hasLS()) return;
  try {
    (globalThis as any).localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore quota/availability errors */
  }
}

function previousDay(key: string): string {
  const d = new Date(`${key}T00:00:00`);
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

export function alreadyPlayedToday(key: string): boolean {
  return load().lastPlayedDate === key;
}

/** Record a completed DAILY round and advance streak/best/history. Idempotent per day. */
export function saveDailyResult(result: RoundResult): PlayerProgress {
  const p = load();
  if (p.lastPlayedDate === result.dateKey) {
    p.todayResult = result; // already counted today; just keep the result
    persist(p);
    return p;
  }
  p.streak = p.lastPlayedDate === previousDay(result.dateKey) ? p.streak + 1 : 1;
  p.lastPlayedDate = result.dateKey;
  p.bestScore = Math.max(p.bestScore, result.total);
  p.history = [...p.history, { dateKey: result.dateKey, total: result.total }].slice(-60);
  p.todayResult = result;
  persist(p);
  return p;
}

/** Practice never mutates streak/lastPlayedDate/todayResult — or the daily best (FR-015). */
export function recordPracticeBest(total: number): PlayerProgress {
  const p = load();
  if (total > p.bestPractice) {
    p.bestPractice = total;
    persist(p);
  }
  return p;
}
