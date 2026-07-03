/** Visual themes for quick side-by-side comparison (map + UI chrome). */
export type ThemeId = 'parchment' | 'chart' | 'ink' | 'poster' | 'canyon' | 'coast';

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'poster', label: 'Poster' },
  { id: 'canyon', label: 'Canyon' },
  { id: 'coast', label: 'Coast' },
  { id: 'parchment', label: 'Parchment' },
  { id: 'chart', label: 'Nautical' },
  { id: 'ink', label: 'Pen & ink' },
];

export const DEFAULT_THEME: ThemeId = 'poster';

/** Themes in the bold flat travel-poster family (filled-dot marker, no map texture). */
export const POSTER_FAMILY: ThemeId[] = ['poster', 'canyon', 'coast'];

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === 'string' && THEMES.some((t) => t.id === v);
}
