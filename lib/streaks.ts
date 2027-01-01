import { addDays, iso, parseIso } from './date';
import { skippedReview } from './study-progress';
import type { Day } from './types';

export type DayResult = 'done' | 'missed' | 'off' | 'pending';

/** A study day: off/empty days neither break nor extend the streak. */
export function studyResult(day: Day | undefined): DayResult {
  if (!day || day.off || day.tasks.every(skippedReview)) return 'off';
  return day.tasks.every((t) => t.done) ? 'done' : 'missed';
}

/**
 * Streak from per-day results. Today counts only once done (never breaks it).
 * Off days are skipped; a missed day, or a past day with no record, ends a run.
 */
export function computeStreak(results: Map<string, DayResult>, today: string) {
  const at = (d: string): DayResult => results.get(d) ?? (d === today ? 'pending' : 'missed');
  const t = parseIso(today);

  let current = 0;
  if (at(today) === 'done') current++;
  for (let d = addDays(t, -1), guard = 0; guard < 3650; d = addDays(d, -1), guard++) {
    const r = at(iso(d));
    if (r === 'off') continue;
    if (r !== 'done') break;
    current++;
  }

  const dates = [...results.keys()].filter((d) => d <= today).sort();
  let best = current;
  if (dates.length) {
    let run = 0;
    for (let d = parseIso(dates[0]); iso(d) <= today; d = addDays(d, 1)) {
      const key = iso(d);
      const r = at(key);
      if (r === 'done') best = Math.max(best, ++run);
      else if (r === 'off' || key === today) continue;
      else run = 0;
    }
  }

  const lastSeven = Array.from({ length: 7 }, (_, i) => {
    const date = iso(addDays(t, i - 6));
    return { date, result: at(date) };
  });
  return { current, best, lastSeven };
}
