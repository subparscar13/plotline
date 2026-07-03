# Share Card Contract (`lib/share.ts`)

Builds the result artifact for a completed round and delivers it via the Web Share API with a
clipboard fallback (FR-016). **Must not leak the day's answers (FR-017, SC-008).**

```ts
buildShareText(result: RoundResult): string
share(result: RoundResult): Promise<'shared' | 'copied'>   // navigator.share, else clipboard
```

## Output format (example)

```
Plotline #142 — 4,310/5,000
📍🟩🟩 🗓️🟩🟨
📍🟩🟨 🗓️🟩🟩
📍🟨⬜ 🗓️🟩🟩
📍🟩🟩 🗓️🟨⬜
📍🟩🟩 🗓️🟩🟩
playplotline … /plotline
```

- One row per question; a place glyph + year glyph bucketed into tiers (e.g. 🟩 strong / 🟨 partial /
  ⬜ weak) derived from `placePts`/`yearPts`.
- Header: `Plotline #<roundNumber> — <total>/5,000`.
- A bare game URL MAY be included; it MUST be the game root, never a link encoding today's answers.

## No-leak invariants (tested)

- The string contains **no** site `name`, `lat`, `lon`, or `year` from any question.
- Tier glyphs convey only *how well you did*, not *what the answer was*.
- Any included URL has no query/fragment encoding the day's questions or answers.
- `share()` resolves to `'shared'` when `navigator.share` exists and succeeds, else copies to clipboard
  and resolves `'copied'`; it never rejects to the UI on user-cancel.
