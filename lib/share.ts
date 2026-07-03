/**
 * Share card (contracts/share-card.md). MUST NOT leak the day's answers — the
 * text is built ONLY from per-question point tiers + round number + total. No
 * names, coordinates, years, or answer-encoding URLs.
 */
import type { RoundResult } from './storage';

function glyph(pts: number): string {
  if (pts >= 400) return '🟩';
  if (pts >= 150) return '🟨';
  return '⬜';
}

export function buildShareText(result: RoundResult): string {
  const title = result.mode === 'practice' ? 'Plotline (practice)' : `Plotline #${result.roundNumber}`;
  const header = `${title} — ${result.total.toLocaleString()}/5,000`;
  const rows = result.perQuestion.map((s) => `📍${glyph(s.placePts)} 🗓️${glyph(s.yearPts)}`);
  return [header, ...rows].join('\n');
}

/**
 * Share via Web Share API, falling back to clipboard. Never rejects on
 * user-cancel. 'manual' = neither share nor clipboard worked — the caller must
 * show the text for the player to copy by hand (never claim "copied" falsely).
 */
export async function share(result: RoundResult): Promise<'shared' | 'copied' | 'manual'> {
  const text = buildShareText(result);
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { share?: (d: { text: string }) => Promise<void> }) : undefined;
  if (nav?.share) {
    try {
      await nav.share({ text });
      return 'shared';
    } catch {
      /* user cancelled or share failed — fall through to clipboard */
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'manual';
  }
}
