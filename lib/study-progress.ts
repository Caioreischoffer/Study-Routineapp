import { addDays, iso, parseIso } from './date';
import { schedule } from './srs';
import type { Card, Task, Week } from './types';

export function isReview(task: Task) {
  return task.kind === 'review' || (!task.kind && task.t === 'Revisar cartões vencidos');
}

// For past streak days, check what was still outstanding at the end of that day.
// A later rating must not erase a missed review. Never reschedule a stored card.
function outstanding(card: Card, date: string, today: string) {
  if (date === today) return card.due <= today;
  if (card.created > date) return false;
  const history = card.hist ?? [];
  if (!history.some(entry => entry.d > date)) return card.due <= date;
  if (history.length >= 20) return true; // The start of the history may be missing.
  let state = { ivl: 0, ease: 2.5, reps: 0 };
  let due = iso(addDays(parseIso(card.created), 1));
  for (const entry of history) {
    if (entry.d > date) break;
    if (entry.r < 1 || entry.r > 4) continue;
    state = schedule(state, entry.r as 1 | 2 | 3 | 4);
    due = iso(addDays(parseIso(entry.d), state.ivl));
  }
  return due <= date;
}

// Read-only view. Keep indices stable for both session boundaries and course writes.
export function studyProgressWeek(week: Week, cards: Card[], today: string): Week {
  const monday = parseIso(week.id);
  return { ...week, days: week.days.map((day, i) => {
    const date = iso(addDays(monday, i));
    if (date > today || !day.tasks.some(isReview) || cards.some(c => outstanding(c, date, today))) return day;
    return { ...day, tasks: day.tasks.map(task => isReview(task) ? { ...task, done: true, m: 0 } : task) };
  }) };
}

export const skippedReview = (task: Task) => isReview(task) && task.done && task.m === 0;
