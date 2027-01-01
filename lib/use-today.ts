'use client';
import { useMemo } from 'react';
import { studyProgressWeek } from './study-progress';
import { useAppData, weekIdOf } from './app-data';
import { startOfDay, weekdayIndex } from './date';
import { currentBlock } from './schedule';
import type { DayRecord } from './store/types';
import { hasTraining, scheduleFor, sessionOf, streaksFor, toggleTask } from './today';
import { assignLessons } from './week';

/** Everything the app needs about today, derived from stored data. */
export function useToday() {
  const d = useAppData();
  const date = startOfDay(d.now);
  const dayIdx = weekdayIndex(date);
  const weekId = weekIdOf(date);
  const rec = d.day(d.today);
  const schedule = scheduleFor(date, rec, d.settings);
  const { current, next } = currentBlock(schedule, d.now);
  const week = d.week(weekId);
  const progressWeeks = useMemo(() => Object.fromEntries(Object.entries(d.weeks).map(
    ([id, saved]) => [id, studyProgressWeek(saved, d.cards, d.today)],
  )), [d.weeks, d.cards, d.today]);
  const progressWeek = progressWeeks[weekId] ?? studyProgressWeek(week, d.cards, d.today);
  const assigned = assignLessons(progressWeek, d.courses, undefined, weekId === weekIdOf(d.now) ? dayIdx : 0);
  const studyTasks = assigned.days[dayIdx].tasks;
  const streaks = streaksFor({ weeks: progressWeeks, days: d.days, today: d.today, currentWeek: progressWeek });

  return {
    ...d,
    date,
    dayIdx,
    weekId,
    rec,
    schedule,
    current,
    next,
    week,
    progressWeek,
    progressWeeks,
    assigned,
    studyTasks,
    streaks,
    session: sessionOf(date),
    training: hasTraining(date, rec),
    toggleStudy(taskIdx: number, on: boolean) {
      const r = toggleTask(week, assigned, d.courses, dayIdx, taskIdx, on);
      d.saveWeek(r.week);
      if (r.course) d.saveCourse(r.course);
    },
    updateDay(patch: Partial<DayRecord>) {
      d.saveDay({ ...rec, ...patch });
    },
  };
}

export type Today = ReturnType<typeof useToday>;
