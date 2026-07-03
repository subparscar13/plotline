/**
 * Bank validation (T007). Validates public/questions.json against the shipped
 * schema rules (contracts/questions.schema.json) + the extra fairness rules from
 * data-model.md. The recognizability gate (FR-021, constitution V "TESTED") is
 * NHL membership: every shipped question's id must be a National Historic
 * Landmark present in the pool.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import type { Question } from '../lib/types';

const ROOT = process.cwd();
const questions = JSON.parse(readFileSync(join(ROOT, 'public', 'questions.json'), 'utf8')) as Question[];
const pool = JSON.parse(readFileSync(join(ROOT, 'data', 'nrhp', 'nhl_points.json'), 'utf8')) as {
  refnum: string;
  name: string;
}[];
const nameByRef = new Map(pool.map((p) => [p.refnum, p.name]));
const nhlRefs = new Set(pool.map((p) => p.refnum));

const YEAR_MIN = 1700;
const YEAR_MAX = 2026;

describe('question bank', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(questions)).toBe(true);
    expect(questions.length).toBeGreaterThan(0);
  });

  it('has unique ids', () => {
    const ids = new Set(questions.map((q) => q.id));
    expect(ids.size).toBe(questions.length);
  });

  it('every question satisfies the shipped schema + field rules', () => {
    for (const q of questions) {
      expect(typeof q.id, q.id).toBe('string');
      expect(q.id.length).toBeGreaterThan(0);
      expect(typeof q.name).toBe('string');
      expect(q.name.length).toBeGreaterThan(0);
      expect(typeof q.lat).toBe('number');
      expect(q.lat).toBeGreaterThanOrEqual(17);
      expect(q.lat).toBeLessThanOrEqual(72);
      expect(typeof q.lon).toBe('number');
      expect(q.lon).toBeGreaterThanOrEqual(-180);
      expect(q.lon).toBeLessThanOrEqual(-64);
      expect(Number.isInteger(q.year)).toBe(true);
      expect(q.year).toBeGreaterThanOrEqual(YEAR_MIN);
      expect(q.year).toBeLessThanOrEqual(YEAR_MAX);
      expect([1, 2, 3]).toContain(q.difficulty);
      expect(q.era.length).toBeGreaterThan(0);
      expect(q.region.length).toBeGreaterThan(0);
      expect(q.clue.trim().length).toBeGreaterThan(0);
      expect(q.significance.trim().length).toBeGreaterThan(0);
    }
  });

  it('clues do not leak the site name or the year (FR-009/share safety)', () => {
    for (const q of questions) {
      const raw = nameByRef.get(q.id);
      if (raw) expect(q.clue.toLowerCase(), `clue for ${q.id}`).not.toContain(raw.toLowerCase());
      expect(q.clue, `clue for ${q.id}`).not.toContain(String(q.year));
    }
  });

  it('FAIRNESS GATE: every shipped question is a National Historic Landmark (recognizability threshold, FR-021)', () => {
    for (const q of questions) {
      expect(nhlRefs.has(q.id), `${q.id} (${q.name}) must be an NHL`).toBe(true);
    }
  });

  it('meets the v1 quality-first bank target (SC-009: ~100 recognizable sites, locked)', () => {
    expect(questions.length).toBeGreaterThanOrEqual(100);
  });
});
