import type { Card } from './types';

type SrsState = Pick<Card, 'ease' | 'ivl' | 'reps'>;

/** Classic Anki-like scheduler (same as v2). Rating: 1 Errei, 2 Difícil, 3 Bom, 4 Fácil. */
export function schedule(card: SrsState, rating: 1 | 2 | 3 | 4): SrsState {
  const e = card.ease || 2.5;
  const i = card.ivl || 0;
  const n = card.reps || 0;
  if (rating === 1) return { ivl: 1, ease: Math.max(1.3, e - 0.2), reps: 0 };
  if (rating === 2) return { ivl: n ? Math.max(1, Math.round(i * 1.2)) : 1, ease: Math.max(1.3, e - 0.15), reps: n + 1 };
  if (rating === 3) return { ivl: n ? Math.max(i + 1, Math.round(i * e)) : 3, ease: e, reps: n + 1 };
  return { ivl: n ? Math.max(i + 2, Math.round(i * e * 1.3)) : 5, ease: e + 0.15, reps: n + 1 };
}

export function dueCards(cards: Card[], today: string): Card[] {
  return cards.filter((c) => c.due <= today).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}
