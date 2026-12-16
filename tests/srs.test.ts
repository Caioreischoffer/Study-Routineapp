import { describe, expect, it } from 'vitest';
import { dueCards, schedule } from '@/lib/srs';
import type { Card } from '@/lib/types';

const fresh = { ease: 2.5, ivl: 0, reps: 0 };

describe('schedule', () => {
  it('gives a new card 1/1/3/5 days for ratings 1–4', () => {
    expect([1, 2, 3, 4].map((r) => schedule(fresh, r as 1 | 2 | 3 | 4).ivl)).toEqual([1, 1, 3, 5]);
  });
  it('grows a known card by its ease', () => {
    const c = { ivl: 3, ease: 2.5, reps: 1 };
    expect(schedule(c, 3).ivl).toBe(8);
    const easy = schedule(c, 4);
    expect(easy.ivl).toBe(10);
    expect(easy.ease).toBeCloseTo(2.65);
  });
  it('never lets ease drop below 1.3', () => {
    let c = { ivl: 5, ease: 1.35, reps: 3 };
    for (let i = 0; i < 5; i++) c = schedule(c, 1);
    expect(c.ease).toBe(1.3);
    expect(c.reps).toBe(0);
  });
});

describe('dueCards', () => {
  const card = (id: string, due: string): Card => ({ id, con: id, top: '', pts: ['x'], due, ivl: 0, ease: 2.5, reps: 0, hist: [], created: '2026-12-01' });
  it('returns cards due today or earlier, oldest first', () => {
    const r = dueCards([card('a', '2026-12-17'), card('b', '2026-12-16'), card('c', '2026-12-10')], '2026-12-16');
    expect(r.map((c) => c.id)).toEqual(['c', 'b']);
  });
});
