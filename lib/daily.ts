/**
 * Daily selection (research R5, contracts/logic.md). Date-seeded deterministic
 * pick of 5 — same dateKey → same 5 in the same order for everyone (SC-007).
 * No Date.now()/Math.random() inside pickDaily; the only seed is the key.
 */
import type { Question } from './types';

export const ROUND_SIZE = 5;
/** Launch epoch for "Plotline #N" numbering. */
const EPOCH = '2026-06-01';

/** 'YYYY-MM-DD' in the player's LOCAL timezone (FR-012). */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedFromKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick 5 questions for a day. Each question is ranked by hash(id + dateKey) —
 * NOT by shuffling the whole bank — so the selection is stable per question:
 * adding/removing a question in the bank only affects days where that specific
 * question would rank into (or out of) the top picks, instead of reshuffling
 * every day's puzzle (SC-007 across content deploys). Region-diverse first pass,
 * a guaranteed easy/medium opener (spec: "balanced across difficulty"), ordered
 * easy→hard. Pure: seeded only by `key` + question ids.
 */
export function pickDaily(bank: readonly Question[], key: string): Question[] {
  const ranked = bank
    .map((q) => ({ q, h: seedFromKey(`${q.id}|${key}`) }))
    .sort((a, b) => a.h - b.h || (a.q.id < b.q.id ? -1 : 1))
    .map((x) => x.q);

  const chosen: Question[] = [];
  const usedRegions = new Set<string>();
  // First pass: prefer region diversity.
  for (const q of ranked) {
    if (chosen.length >= ROUND_SIZE) break;
    if (!usedRegions.has(q.region)) {
      chosen.push(q);
      usedRegions.add(q.region);
    }
  }
  // Fill remainder if region diversity ran out.
  for (const q of ranked) {
    if (chosen.length >= ROUND_SIZE) break;
    if (!chosen.includes(q)) chosen.push(q);
  }
  // Difficulty floor: never deal an all-hard day — swap in the best-ranked
  // easy/medium question if the pick came up all difficulty-3.
  if (chosen.every((q) => q.difficulty === 3)) {
    const easier = ranked.find((q) => q.difficulty < 3);
    if (easier) chosen[chosen.length - 1] = easier;
  }
  return chosen.sort((a, b) => a.difficulty - b.difficulty);
}

/** Practice: a fresh random 5 (P1). */
export function pickPractice(bank: readonly Question[], rng: () => number = Math.random): Question[] {
  const shuffled = shuffle(bank, rng);
  const chosen: Question[] = [];
  const usedRegions = new Set<string>();
  for (const q of shuffled) {
    if (chosen.length >= ROUND_SIZE) break;
    if (!usedRegions.has(q.region)) {
      chosen.push(q);
      usedRegions.add(q.region);
    }
  }
  for (const q of shuffled) {
    if (chosen.length >= ROUND_SIZE) break;
    if (!chosen.includes(q)) chosen.push(q);
  }
  return chosen.sort((a, b) => a.difficulty - b.difficulty);
}

/** "Plotline #N" — days since EPOCH + 1; identical for all players on a given day. */
export function roundNumber(key: string): number {
  const a = Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10));
  const b = Date.UTC(+EPOCH.slice(0, 4), +EPOCH.slice(5, 7) - 1, +EPOCH.slice(8, 10));
  return Math.floor((a - b) / 86_400_000) + 1;
}
