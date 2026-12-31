'use client';
import Link from 'next/link';
import { useState } from 'react';
import { DayList } from '@/components/hoje/DayList';
import { DayRing } from '@/components/hoje/DayRing';
import { NowCard } from '@/components/hoje/NowCard';
import { WeekBars } from '@/components/hoje/WeekBars';
import { ChangeDaySheet } from '@/components/rotina/ChangeDaySheet';
import { StreakFire } from '@/components/StreakFire';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { shelf } from '@/content/books';
import { FOODS } from '@/content/nutrition/foods';
import { chosenItems } from '@/content/nutrition/plan';
import { EXERCISES, WORKOUT_WEEK } from '@/content/workouts';
import { DIAS, MESES, parseIso } from '@/lib/date';
import { dayProgress, donePatch, tasksOf } from '@/lib/habits';
import { lastSets } from '@/lib/lifts';
import { isNewRoutine, weekDates } from '@/lib/routine2027';
import type { Block } from '@/lib/schedule';
import { scheduleFor } from '@/lib/today';
import { useToday } from '@/lib/use-today';

export default function HojePage() {
  const t = useToday();
  const [sheet, setSheet] = useState(false);
  const p = dayProgress(t.schedule, t.rec, t.studyTasks);
  const changed = t.rec.variant !== 'default' || Object.keys(t.rec.edits).length > 0;
  const check = (b: Block, on: boolean) => t.updateDay(donePatch(b, t.rec, on));

  const week = weekDates(t.date).map((date, i) => {
    if (date > t.today) return { date, pct: null, today: false };
    const rec = t.day(date);
    return { date, today: date === t.today, pct: dayProgress(scheduleFor(parseIso(date), rec, t.settings), rec, t.week.days[i].tasks).pct };
  });

  /** One line that saves opening the tab. */
  const detail = (b: Block): string => {
    if (b.kind === 'study') return tasksOf(b, t.studyTasks).find((x) => !x.done)?.view.title ?? '';
    if (b.kind === 'meal') {
      const items = chosenItems(t.dayIdx, b.mealKey!, t.rec.mealChoice?.[b.mealKey!]);
      return items?.slice(0, 3).map((i) => FOODS[i.food].name).join(', ') ?? '';
    }
    if (b.kind === 'training' && isNewRoutine(t.today)) {
      const w = WORKOUT_WEEK[t.dayIdx];
      if (!w) return '';
      const s = lastSets(t.lifts, w.items[0].ex, t.today);
      return `${EXERCISES[w.items[0].ex].name}${s ? ` · antes ${String(s[0].kg).replace('.', ',')} kg` : ''}`;
    }
    if (b.kind === 'reading') {
      const k = shelf(t.books).find((x) => x.status === 'lendo');
      return k ? `${k.title}${k.page ? ` · página ${k.page}` : ''}` : '';
    }
    return '';
  };

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[28px] leading-tight font-bold md:text-[34px]">{DIAS[t.dayIdx]}, {t.date.getDate()} de {MESES[t.date.getMonth()]}</h1>
        <div className="flex flex-wrap gap-2">
          <StreakFire area="study" count={t.streaks.study.current} lit={t.streaks.study.todayDone} />
          <StreakFire area="training" count={t.streaks.training.current} lit={t.streaks.training.todayDone} />
          <StreakFire area="food" count={t.streaks.food.current} lit={t.streaks.food.todayDone} />
        </div>
      </header>

      <NowCard t={t} detail={detail} onDone={(b) => check(b, true)} />

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Section title="Seu dia" aside={<Button variant="ghost" aria-label="Mudar o dia" onClick={() => setSheet(true)}>✏️ Mudar</Button>}>
          <DayList blocks={t.schedule} current={t.current} next={t.next} rec={t.rec} study={t.studyTasks} onCheck={check} />
          {changed && <div className="border-t border-ln p-3"><Button onClick={() => t.updateDay({ variant: 'default', edits: {} })}>Voltar ao padrão</Button></div>}
        </Section>
        <div className="grid gap-4">
          <Section title="Hoje"><DayRing p={p} /></Section>
          <Section title="Semana" aside={<Link href="/calendario" className="flex min-h-11 items-center font-semibold text-pri">Ver tudo →</Link>}><WeekBars days={week} /></Section>
        </div>
      </div>

      <ChangeDaySheet open={sheet} onClose={() => setSheet(false)} variant={t.rec.variant} edits={t.rec.edits} blocks={t.schedule}
        onChange={(x) => t.updateDay({ ...x, ...(x.variant ? { edits: {} } : {}) })} />
    </div>
  );
}
