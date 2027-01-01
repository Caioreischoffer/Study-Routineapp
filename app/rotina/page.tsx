'use client';
import './hoje.css';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useFocusTimer, FocusCard, TodayList, TrainingCard, WaterCard, WeekStrip } from '@/components/inicio/Cards';
import { Tell } from '@/components/inicio/Tell';
import { ChangeDaySheet } from '@/components/rotina/ChangeDaySheet';
import { StreakFire } from '@/components/StreakFire';
import { shelf } from '@/content/books';
import { FOODS } from '@/content/nutrition/foods';
import { chosenItems } from '@/content/nutrition/plan';
import { EXERCISES, WORKOUT_WEEK } from '@/content/workouts';
import { DIAS, MESES, toMinutes } from '@/lib/date';
import { counts, dayProgress, donePatch, isDone, linkOf, tasksOf } from '@/lib/habits';
import { dayOfYear, levelOf, PER_LEVEL, QUOTES, totalXp } from '@/lib/inicio';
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

function Now({ t, complete, timer }: { t: Today; complete: boolean; timer: ReturnType<typeof useFocusTimer> }) {
  const b = t.current;
  const now = t.now.getHours() * 60 + t.now.getMinutes();
  const link = b && linkOf(b);
  const done = !!b && isDone(b, t.rec, t.studyTasks);
  const study = b?.kind === 'study' || b?.kind === 'project';
  // Three missed blocks during a study slot offer a short start, without modifying the schedule.
  const behind = study && !done && t.schedule.filter(x =>
    counts(x) && toMinutes(x.end) <= now && !isDone(x, t.rec, t.studyTasks)).length >= 3;
  const title = b?.key === 'light' ? 'Estudo leve' : b?.title ?? 'Tempo livre';
  const more = behind ? 'Ainda dá tempo. Comece com 5 min.' : b && detail(t, b);
  return (
    <section aria-label="Agora" className={`orbit hero ${complete ? 'complete' : b && !done ? 'active' : ''}`}>
      <div aria-hidden className="planet"><i /></div>
      <div className="activity">
        <p className="kicker">{complete ? 'Tudo feito' : b ? `Agora · ${left(toMinutes(b.end) - now)}` : 'Agora'}</p>
        <h2>{complete ? 'Dia concluído' : title}</h2>
        {complete ? <p>Hora de descansar.</p> : <>
          {more && <p>{more}</p>}
          {t.next && <p className="after">Depois · {t.next.start} {t.next.title}</p>}
        </>}
        <div className="actions">
          {complete ? <a href="#summary">Ver resumo</a> : done ? <strong>✓ Feito</strong> : <>
            {behind ? timer.run ? <a href="#focus">Ver foco</a> :
              <button type="button" onClick={() => timer.go(5)}>Começar 5 min</button>
              : link && <Link href={link}>Começar</Link>}
            {b && counts(b) && b.kind !== 'study' &&
              <button type="button" onClick={() => t.updateDay(donePatch(b, t.rec, true))}>Já fiz</button>}
            {behind && b.kind === 'study' && <Link href="/estudos" title="Marcar tarefas em Estudo">Já fiz</Link>}
          </>}
        </div>
      </div>
    </section>
  );
}

const essentials = [['meditation', 'Meditação'], ['study', 'Estudo'], ['training', 'Treino']] as const;
function Essentials({ t, progress: p }: { t: Today; progress: ReturnType<typeof dayProgress> }) {
  return (
    <section className="orbit essentials" aria-label="Essenciais" id="summary">
      <div className="daily" role="img" aria-label={`${p.done} de ${p.total} tarefas feitas hoje`}>
        <svg viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r="45" stroke="#373e46" />
          {p.done > 0 && <circle cx="50" cy="50" r="45" stroke="#168DCA" pathLength="100"
            strokeDasharray={`${100 * p.done / p.total} 100`} strokeLinecap="round" />}
        </svg>
        <b>{p.done}<small>/{p.total}</small></b>
      </div>
      <div><h2>Essenciais</h2>
        <div className="indicators">
          {essentials.map(([kind, label]) => {
            const blocks = t.schedule.filter(x => x.kind === kind);
            const checked = blocks.length && blocks.every(x => isDone(x, t.rec, t.studyTasks));
            const status = !blocks.length ? 'não programado' : checked ? 'concluído' : 'pendente';
            return <span key={kind}><i aria-hidden>{!blocks.length ? '–' : checked ? '✓' : ''}</i>{label}<span className="sr-only">: {status}</span></span>;
          })}
        </div>
      </div>
    </section>
  );
}


export default function HojePage() {
  const t = useToday();
  const [sheet, setSheet] = useState(false);
  const changed = t.rec.variant !== 'default' || Object.keys(t.rec.edits).length > 0;
  const day = dayOfYear(t.date);
  const xp = useMemo(() => totalXp({ days: t.days, weeks: t.progressWeeks, settings: t.settings, today: t.today }), [t.days, t.progressWeeks, t.settings, t.today]);
  const lv = levelOf(xp);
  const [quote, by, use] = QUOTES[t.dayIdx];

  const timer = useFocusTimer(t);
  const progress = dayProgress(t.schedule, t.rec, t.studyTasks);
  return (
    <div className="ace">
      <header className="mast">
        <span aria-label="Ace07x">Ace<span className="zero">0</span>7x</span>
        <div><p>{DIAS[t.dayIdx]}, {t.date.getDate()} de {MESES[t.date.getMonth()]}</p>
          <h1>Dia {day.n} de {day.of}</h1>
          <div className="year-line" aria-hidden><span style={{ width: `${day.n / day.of * 100}%` }} /></div>
        </div>
      </header>
      <div className="dashboard">
        <div className="stack primary">
          <Now t={t} complete={progress.total > 0 && progress.done === progress.total} timer={timer} />
          <Essentials t={t} progress={progress} />
          <Tell t={t} />
        </div>
        <TodayList t={t} onChange={() => setSheet(true)} changed={changed} />
        <TrainingCard t={t} />
        <div className="stack personal">
          <WaterCard t={t} />
          <section className="orbit level" aria-label="Nível">
            <h2>Nível {lv.level}</h2>
            <progress aria-label="Progresso do nível" max={PER_LEVEL} value={xp % PER_LEVEL} />
            <p>{xp % PER_LEVEL} / {PER_LEVEL} XP</p>
            <div className="flex">
              <StreakFire area="study" count={t.streaks.study.current} lit={t.streaks.study.todayDone} />
              <StreakFire area="training" count={t.streaks.training.current} lit={t.streaks.training.todayDone} />
              <StreakFire area="food" count={t.streaks.food.current} lit={t.streaks.food.todayDone} />
            </div>
          </section>
          <FocusCard t={t} timer={timer} />
        </div>
        <div className="stack agenda">
          <figure><blockquote>“{quote}”</blockquote>
            <figcaption>{by}<span className="mt-2 block">{use}</span></figcaption>
          </figure>
        </div>
        <WeekStrip t={t} due={dueCards(t.cards, t.today).length} />
      </div>
      <ChangeDaySheet open={sheet} onClose={() => setSheet(false)} variant={t.rec.variant} edits={t.rec.edits} blocks={t.schedule}
        onChange={(x) => t.updateDay({ ...x, ...(x.variant ? { edits: {} } : {}) })} />
    </div>
  );
}
