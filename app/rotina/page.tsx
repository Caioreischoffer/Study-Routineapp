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
import { dayProgress, donePatch, isEssential, isDone } from '@/lib/habits';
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
  const essentials = t.schedule.filter(isEssential);

  const week = weekDates(t.date).map((date, i) => {
    if (date > t.today) return { date, pct: null, today: false };
    const rec = t.day(date);
    return { date, today: date === t.today, pct: dayProgress(scheduleFor(parseIso(date), rec, t.settings), rec, t.week.days[i].tasks).pct };
  });

  /** One line that saves opening the tab. */
  const detail = (b: Block): string => {
    if (b.kind === 'study') return t.studyTasks.find((x) => !x.done)?.view.title ?? '';
    if (b.kind === 'meal') {
      const items = chosenItems(t.dayIdx, b.mealKey!, t.rec.mealChoice?.[b.mealKey!]);
      return items?.slice(0, 4).map((i) => FOODS[i.food].name).join(', ') ?? '';
    }
    if (b.kind === 'training' && isNewRoutine(t.today)) {
      const w = WORKOUT_WEEK[t.dayIdx];
      if (!w) return '';
      const s = lastSets(t.lifts, w.items[0].ex, t.today);
      return `Começa com ${EXERCISES[w.items[0].ex].name.toLowerCase()}${s ? `. Da última vez: ${s.length}×${s[0].reps} com ${String(s[0].kg).replace('.', ',')} kg` : ''}`;
    }
    if (b.kind === 'reading') {
      const k = shelf(t.books).find((x) => x.status === 'lendo');
      return k ? `${k.title}${k.page ? `, da página ${k.page}` : ''}` : '';
    }
    if (b.kind === 'journal') return 'Escreva pelo menos três linhas sobre o dia.';
    if (b.kind === 'meditation') return 'Sente, solte os ombros e siga a respiração.';
    if (b.kind === 'muay') return 'Leve água, luvas e toalha.';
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

      <ul aria-label="Essenciais de hoje" className="grid grid-cols-3 gap-2">
        {essentials.map((b) => {
          const done = isDone(b, t.rec, t.studyTasks);
          return (
            <li key={b.key} className={`rounded-xl border p-3 text-center ${done ? 'border-ok bg-ok-bg text-ok-tx' : 'border-ln bg-sf'}`}>
              <span className="block text-sm text-ink3">{b.start}</span>
              <b className="block leading-tight">{b.kind === 'training' ? 'Academia' : b.title}</b>
              <span className="text-sm">{done ? '✓ feito' : 'essencial'}</span>
            </li>
          );
        })}
      </ul>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Section title="Seu dia" aside={<Button variant="ghost" onClick={() => setSheet(true)}>Mudar o dia</Button>}>
          <DayList blocks={t.schedule} current={t.current} next={t.next} rec={t.rec} study={t.studyTasks} onCheck={check} />
          {changed && <div className="border-t border-ln p-3"><Button onClick={() => t.updateDay({ variant: 'default', edits: {} })}>Voltar ao padrão</Button></div>}
        </Section>
        <div className="grid gap-4">
          <Section title="Hoje em números"><DayRing p={p} /></Section>
          <Section title="Sua semana" aside={<Link href="/calendario" className="flex min-h-11 items-center font-semibold text-pri">Calendário →</Link>}><WeekBars days={week} /></Section>
        </div>
      </div>

      <ChangeDaySheet open={sheet} onClose={() => setSheet(false)} variant={t.rec.variant} edits={t.rec.edits} blocks={t.schedule}
        onChange={(x) => t.updateDay({ ...x, ...(x.variant ? { edits: {} } : {}) })} />
    </div>
  );
}
