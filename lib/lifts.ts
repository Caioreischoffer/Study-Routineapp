import type { LiftLog, LiftSet } from './types';

export type Point = { date: string; kg: number; reps: number };
const best = (sets: LiftSet[]) => sets.reduce((a, s) => (s.kg > a.kg || (s.kg === a.kg && s.reps > a.reps) ? s : a));

/** Heaviest set of each session of an exercise, oldest first. */
export function history(logs: Record<string, LiftLog>, ex: string): Point[] {
  return Object.values(logs).filter((l) => l.sets?.[ex]?.length).sort((a, b) => a.date.localeCompare(b.date)).map((l) => ({ date: l.date, ...best(l.sets[ex]) }));
}

export function lastSets(logs: Record<string, LiftLog>, ex: string, before: string): LiftSet[] | null {
  const l = Object.values(logs).filter((x) => x.date < before && x.sets?.[ex]?.length).sort((a, b) => b.date.localeCompare(a.date))[0];
  return l ? l.sets[ex] : null;
}

/** Double progression: every set reached the top of the range, so raise the load a little. */
export const shouldRaise = (sets: LiftSet[] | null, max: number, planned: number) => !!sets && sets.length >= planned && sets.every((s) => s.reps >= max);
