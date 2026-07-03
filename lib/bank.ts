/** BasePath-aware loader for the shipped question bank. */
import { asset } from './basePath';
import type { Question } from './types';

export async function loadQuestions(): Promise<Question[]> {
  // no-cache = always revalidate (ETag/304 when unchanged, ~41KB when not). The
  // daily pick depends on bank content, so a stale cached bank after a content
  // deploy would give a player a different puzzle than everyone else (SC-007).
  const res = await fetch(asset('/questions.json'), { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to load questions.json (${res.status})`);
  return (await res.json()) as Question[];
}

export type { Question };
