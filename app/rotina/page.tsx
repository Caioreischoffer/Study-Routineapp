'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FocusCard, Quests, TodayList, TrainingCard, WaterCard, WeekStrip } from '@/components/inicio/Cards';
import { Opening, Scene } from '@/components/inicio/Scene';
import { Tell } from '@/components/inicio/Tell';
import { ChangeDaySheet } from '@/components/rotina/ChangeDaySheet';
import { StreakFire } from '@/components/StreakFire';
import { shelf } from '@/content/books';
import { FOODS } from '@/content/nutrition/foods';
import { chosenItems } from '@/content/nutrition/plan';
import { EXERCISES, WORKOUT_WEEK } from '@/content/workouts';
import { DIAS, MESES, toMinutes } from '@/lib/date';
import { donePatch, isDone, linkOf, tasksOf } from '@/lib/habits';
import { dayOfYear, levelOf, QUOTES, totalXp } from '@/lib/inicio';
import { lastSets } from '@/lib/lifts';
import { isNewRoutine } from '@/lib/routine2027';
import type { Block } from '@/lib/schedule';
import { dueCards } from '@/lib/srs';
import { useToday, type Today } from '@/lib/use-today';

const left = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);

/** One line that saves opening the tab. */
function detail(t: Today, b: Block): string {
  if (b.kind === 'study') return tasksOf(b, t.studyTasks).find((x) => !x.done)?.view.title ?? '';
  if (b.kind === 'meal') {
    const items = chosenItems(t.dayIdx, b.mealKey!, t.rec.mealChoice?.[b.mealKey!]);
    return items?.slice(0, 3).map((i) => FOODS[i.food].name).join(', ') ?? '';
  }
  if (b.kind === 'training' && isNewRoutine(t.today)) {
    const w = WORKOUT_WEEK[t.dayIdx];
    if (!w) return '';
    const s = lastSets(t.lifts, w.items[0].ex, t.today);
    return `${EXERCISES[w.items[0].ex].name}${s ? `, antes ${String(s[0].kg).replace('.', ',')} kg` : ''}`;
  }
  if (b.kind === 'reading') {
    const k = shelf(t.books).find((x) => x.status === 'lendo');
    return k ? `${k.title}${k.page ? `, página ${k.page}` : ''}` : '';
  }
  return '';
}

function Now({ t }: { t: Today }) {
  const b = t.current;
  const now = t.now.getHours() * 60 + t.now.getMinutes();
  const link = b && linkOf(b);
  const done = !!b && isDone(b, t.rec, t.studyTasks);
  const canCheck = b && ((b.kind !== 'study' && !!link) || b.kind === 'muay' || b.kind === 'project');
  const more = b ? detail(t, b) : '';
  return (
    <section aria-label="Agora" className="sombra flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="min-w-0">
        <p className="text-[15px] text-ink2">Agora{b ? `, faltam ${left(toMinutes(b.end) - now)}` : ''}</p>
        <h2 className="text-2xl leading-tight font-semibold">{b ? b.title : 'Tempo livre'}</h2>
        {more && <p className="text-ink2">{more}</p>}
        {t.next && <p className="text-[15px] text-ink2">Depois, às {t.next.start}: {t.next.title}</p>}
      </div>
      <div className="flex gap-2">
        {link && !done && <Link href={link} className="inline-flex min-h-11 items-center rounded-xl bg-pri-btn px-5 font-semibold text-pri-on hover:bg-pri-btn-h" style={{ textShadow: 'none' }}>Começar</Link>}
        {canCheck && !done && <button type="button" className="pad backdrop-blur-md" onClick={() => t.updateDay(donePatch(b, t.rec, true))}>Já fiz</button>}
        {done && <p className="font-semibold text-pri">✓ Feito</p>}
      </div>
    </section>
  );
}

export default function HojePage() {
  const t = useToday();
  const [sheet, setSheet] = useState(false);
  const changed = t.rec.variant !== 'default' || Object.keys(t.rec.edits).length > 0;
  const day = dayOfYear(t.date);
  const xp = useMemo(() => totalXp({ days: t.days, weeks: t.weeks, settings: t.settings, today: t.today }), [t.days, t.weeks, t.settings, t.today]);
  const lv = levelOf(xp);
  const [quote, by, use] = QUOTES[t.dayIdx];

  return (
    <div>
      <Scene id={t.settings.scene} />
      <Opening />
      <div className="pousa grid grid-cols-[minmax(0,1fr)] gap-4 pt-[7vh] lg:min-h-[calc(100dvh-64px)] lg:content-between lg:pt-0">
        <header className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,660px)_minmax(0,1fr)] lg:items-end">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:gap-2">
            <div className="sombra">
              <p className="text-ink2">{DIAS[t.dayIdx]}, {t.date.getDate()} de {MESES[t.date.getMonth()]}</p>
              <h1 className="text-[40px] leading-[1.08] font-light tracking-tight lg:text-[46px]">Dia {day.n} de {day.of}</h1>
            </div>
            <div className="sombra flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <span>Nível {lv.level}</span>
              <span role="progressbar" aria-label="Progresso do nível" aria-valuenow={Math.round(lv.pct)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 w-28 overflow-hidden rounded bg-white/25"><span className="block h-full rounded bg-pri" style={{ width: `${lv.pct}%` }} /></span>
              <span>faltam {lv.left} XP</span>
              <span className="flex gap-1.5">
                <StreakFire area="study" count={t.streaks.study.current} lit={t.streaks.study.todayDone} />
                <StreakFire area="training" count={t.streaks.training.current} lit={t.streaks.training.todayDone} />
                <StreakFire area="food" count={t.streaks.food.current} lit={t.streaks.food.todayDone} />
              </span>
            </div>
            <Now t={t} />
            <Tell t={t} />
          </div>
          <figure className="sombra hidden justify-self-end lg:block lg:max-w-sm lg:pb-10">
            <blockquote className="text-xl leading-snug font-light">“{quote}”</blockquote>
            <figcaption className="mt-2 text-sm text-ink2">{by}<span className="mt-1 block text-ink">{use}</span></figcaption>
          </figure>
        </header>

        <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.3fr)_minmax(0,1.05fr)_minmax(0,1.05fr)_minmax(0,.85fr)] lg:pt-7">
          <div className="col-span-2 grid grid-cols-[minmax(0,1fr)] lg:col-span-1"><Quests t={t} /></div>
          <div className="col-span-2 grid grid-cols-[minmax(0,1fr)] lg:col-span-1"><TodayList t={t} changed={changed} onChange={() => setSheet(true)} /></div>
          <div className="col-span-2 mb-9 lg:hidden"><WeekStrip t={t} due={dueCards(t.cards, t.today).length} /></div>
          <TrainingCard t={t} />
          <WaterCard t={t} />
          <div className="col-span-2 mt-7 grid lg:col-span-1 lg:mt-0"><FocusCard t={t} /></div>
        </div>
        <div className="hidden lg:block"><WeekStrip t={t} due={dueCards(t.cards, t.today).length} /></div>
        <figure className="sombra px-1 py-6 lg:hidden">
          <blockquote className="text-xl leading-snug font-light">“{quote}”</blockquote>
          <figcaption className="mt-2 text-sm text-ink2">{by}<span className="mt-1 block text-ink">{use}</span></figcaption>
        </figure>
      </div>

      <ChangeDaySheet open={sheet} onClose={() => setSheet(false)} variant={t.rec.variant} edits={t.rec.edits} blocks={t.schedule}
        onChange={(x) => t.updateDay({ ...x, ...(x.variant ? { edits: {} } : {}) })} />
    </div>
  );
}
