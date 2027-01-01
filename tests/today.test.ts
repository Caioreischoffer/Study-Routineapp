import { describe, expect, it } from 'vitest';
import { dayProgress } from '@/lib/habits';
import { studyProgressWeek } from '@/lib/study-progress';
import { emptyDay } from '@/lib/store/types';
import { foodResult, streaksFor, toggleTask, trainingResult } from '@/lib/today';
import type { Course, Week } from '@/lib/types';
import { assignLessons, templateWeek } from '@/lib/week';

const cs50 = (): Course => ({ id: 'cs50p', name: 'CS50P', plat: '', st: 'ativo', o: 1, aulas: [{ t: 'A0', done: false }, { t: 'A1', done: false }], prat: [] });

describe('toggleTask', () => {
  it('marks the assigned lesson done and remembers it', () => {
    const w = templateWeek('2026-12-14', false);
    const co = cs50();
    const a = assignLessons(w, [co]);
    const j = w.days[1].tasks.findIndex((t) => t.q === 'aulas');
    const r = toggleTask(w, a, [co], 1, j, true);
    expect(r.week.days[1].tasks[j]).toMatchObject({ done: true, li: 0 });
    expect(r.course?.aulas[0].done).toBe(true);
    expect(w.days[1].tasks[j].done).toBe(false);
  });
  it('unmarks the lesson when the task is unchecked', () => {
    const w = templateWeek('2026-12-14', false);
    const co = cs50();
    const j = w.days[1].tasks.findIndex((t) => t.q === 'aulas');
    const on = toggleTask(w, assignLessons(w, [co]), [co], 1, j, true);
    const off = toggleTask(on.week, assignLessons(on.week, [on.course!]), [on.course!], 1, j, false);
    expect(off.week.days[1].tasks[j].li).toBeUndefined();
    expect(off.course?.aulas[0].done).toBe(false);
  });
});

describe('area results', () => {
  it('food is done when the five main meals are checked', () => {
    const d = emptyDay('2026-12-16');
    expect(foodResult(d)).toBe('missed');
    d.meals = { breakfast: true, snack_am: true, lunch: true, snack_pre: true, dinner: true };
    expect(foodResult(d)).toBe('done');
  });
  it('a day without training needs only the pre-workout-free meals', () => {
    const d = { ...emptyDay('2026-12-20'), meals: { breakfast: true, snack_am: true, lunch: true, dinner: true } };
    expect(foodResult(d, false)).toBe('done');
  });
  it('training needs the session and both mobility routines', () => {
    const d = { ...emptyDay('2026-12-16'), training: true, mobility: { am: true, pm: false } };
    expect(trainingResult(d, true)).toBe('missed');
    d.mobility.pm = true;
    expect(trainingResult(d, true)).toBe('done');
    expect(trainingResult({ ...emptyDay('2026-12-20'), mobility: { am: true, pm: true } }, false)).toBe('done');
  });
});

describe('streaksFor', () => {
  it('does not award progress or XP for a day containing only an empty review', () => {
    const today = '2027-01-04';
    const week = templateWeek(today, false);
    week.days[0].tasks = week.days[0].tasks.slice(0, 1);
    const currentWeek = studyProgressWeek(week, [], today);
    const blocks = ([1, 2] as const).map(half => ({
      half, kind: 'study' as const, key: 'study' + half, start: '08:30', end: '10:15', title: 'Estudo',
    }));
    expect(dayProgress(blocks, emptyDay(today), currentWeek.days[0].tasks)).toMatchObject({ done: 0, total: 0 });
    expect(streaksFor({ weeks: {}, days: {}, today, currentWeek }).study.todayDone).toBe(false);
    expect(week.days[0].tasks[0]).toMatchObject({ m: 15, done: false });
  });
  it('computes the three streaks for today', () => {
    const w: Week = templateWeek('2026-12-14', false);
    w.days[0].tasks.forEach((t) => (t.done = true));
    w.days[1].tasks.forEach((t) => (t.done = true));
    const s = streaksFor({ weeks: { [w.id]: w }, days: {}, today: '2026-12-16', currentWeek: w });
    expect(s.study.current).toBe(2);
    expect(s.study.todayDone).toBe(false);
    expect(s.food.current).toBe(0);
  });
});
