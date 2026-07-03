/**
 * Sub-path awareness (constitution IV / PLAT-001). The game is mounted at
 * /plotline in the hub; the same build can serve standalone by setting
 * NEXT_PUBLIC_BASE_PATH=''. next/link & next/image are prefixed by Next
 * automatically, but raw fetch() of public assets is NOT — use asset() for those.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/plotline';

export function asset(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PATH}${p}`;
}
