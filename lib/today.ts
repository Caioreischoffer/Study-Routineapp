import { TRAINING_WEEK } from '@/content/routine';
import { WORKOUT_WEEK } from '@/content/workouts';
import { baseDay, isNewRoutine, VARIANTS_2027 } from './routine2027';
import { addDays, iso, parseIso, weekdayIndex } from './date';
import { effectiveSchedule, MAIN_MEALS, type Block } from './schedule';
import { computeStreak, studyResult, type DayResult } from './streaks';
import type { DayRecord } from './store/types';
import type { AssignedWeek, Course, Settings, Week } from './types';

/**
 * Checks or unchecks a task. A course-linked task fixes the lesson it was done on
 * and marks that lesson done in the course (and undoes both when unchecked).
 */
export function toggleTask(week: Week, assigned: AssignedWeek, courses: Course[], dayIdx: number, taskIdx: number, on: boolean): { week: Week; course?: Course } {
  const w: Week = structuredClone(week);
  const t = w.days[dayIdx].tasks[taskIdx];
  const view = assigned.days[dayIdx].tasks[taskIdx].view;
  t.done = on;
  const co = t.c && t.q ? courses.find((c) => c.id === t.c) : undefined;
  if (!co || !t.q) return { week: w };
  const course: Course = structuredClone(co);
  const list = course[t.q];
  if (on && view.lessonIndex != null && list[view.lessonIndex]) {
    t.li = view.lessonIndex;
    list[t.li].done = true;
    return { week: w, course };
  }
  if (!on && t.li != null) {
    if (list[t.li]) list[t.li].done = false;
    delete t.li;
    return { week: w, course };
  }
  return { week: w };
}

/** Training session of a weekday (Mon = 0), or null on rest days. */
export function sessionOf(date: Date): { title: string; intensity: string } | null {
  if (isNewRoutine(iso(date))) return WORKOUT_WEEK[weekdayIndex(date)];
  const s = TRAINING_WEEK[weekdayIndex(date)];
  return s.kind === 'rest' ? null : s;
}

/** Whether a day has training, after the day's variant. */
export function hasTraining(date: Date, rec: DayRecord): boolean {
  if (rec.variant === 'no_training') return false;
  if (rec.variant === 'morning_training') return true;
  return !!sessionOf(date);
}

export function scheduleFor(date: Date, rec: DayRecord, settings: Settings): Block[] {
  const s = sessionOf(date);
  if (isNewRoutine(iso(date))) {
    return effectiveSchedule(date, {
      defaults: baseDay(date, settings.times),
      variants: VARIANTS_2027,
      // Nothing to move on a weekend: there is no gym.
      variant: rec.variant === 'morning_training' && !s ? 'default' : rec.variant,
      edits: rec.edits,
      trainingTitle: s?.title,
    });
  }
  return effectiveSchedule(date, {
    defaults: settings.defaults,
    variant: rec.variant === 'default' ? undefined : rec.variant,
    edits: rec.edits,
    trainingTitle: s?.title,
  });
}

/** Food: the main meals of the day are checked (no pre-workout snack on days without training). */
export function foodResult(rec: DayRecord | undefined, training = true): DayResult {
  if (!rec) return 'missed';
  const needed = MAIN_MEALS.filter((m) => training || m !== 'snack_pre');
  return needed.every((m) => rec.meals[m]) ? 'done' : 'missed';
}

/** From Jan 2027: the gym session, plus Muay Thai on the days it is scheduled. */
export function trainingResult2027(date: Date, rec: DayRecord): DayResult {
  const blocks = scheduleFor(date, rec, { uni: false });
  const gym = blocks.some((b) => b.kind === 'training');
  const muay = blocks.some((b) => b.kind === 'muay');
  if (!gym && !muay) return 'off';
  return (!gym || rec.training) && (!muay || rec.done?.muay) ? 'done' : 'missed';
}

/** Training: the session (when there is one) and both mobility routines. */
export function trainingResult(rec: DayRecord | undefined, training: boolean): DayResult {
  if (!rec) return 'missed';
  const ok = (!training || rec.training) && rec.mobility.am && rec.mobility.pm;
  return ok ? 'done' : 'missed';
}

export type AreaStreak = ReturnType<typeof computeStreak> & { todayDone: boolean };

/** The three streaks, from stored weeks and day records. */
export function streaksFor(input: { weeks: Record<string, Week>; days: Record<string, DayRecord>; today: string; currentWeek: Week }) {
  const study = new Map<string, DayResult>();
  const weeks = { ...input.weeks, [input.currentWeek.id]: input.currentWeek };
  for (const w of Object.values(weeks)) {
    const mon = parseIso(w.id);
    w.days.forEach((d, i) => {
      const date = iso(addDays(mon, i));
      if (date <= input.today) study.set(date, studyResult(d));
    });
  }
  const food = new Map<string, DayResult>();
  const training = new Map<string, DayResult>();
  for (const rec of Object.values(input.days)) {
    if (rec.date > input.today) continue;
    const t = hasTraining(parseIso(rec.date), rec);
    food.set(rec.date, foodResult(rec, t));
    training.set(rec.date, isNewRoutine(rec.date) ? trainingResult2027(parseIso(rec.date), rec) : trainingResult(rec, t));
  }
  // Weekend days without a record are rest days, not missed training.
  for (let i = 0; i < 400; i++) {
    const d = addDays(parseIso(input.today), -i);
    if (!isNewRoutine(iso(d))) break;
    if (!sessionOf(d) && !training.has(iso(d))) training.set(iso(d), 'off');
  }
  const pack = (m: Map<string, DayResult>): AreaStreak => {
    const todayDone = m.get(input.today) === 'done';
    if (!todayDone && m.get(input.today) === 'missed') m.set(input.today, 'pending');
    return { ...computeStreak(m, input.today), todayDone };
  };
  return { study: pack(study), food: pack(food), training: pack(training) };
}
