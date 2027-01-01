'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Object3D } from '@/components/ui/Object3D';
import { TARGETS } from '@/content/nutrition/plan';
import { WORKOUT_WEEK } from '@/content/workouts';
import { DIAS, parseIso, toMinutes } from '@/lib/date';
import { colorOf, counts, dayProgress, donePatch, isDone, linkOf, tasksOf } from '@/lib/habits';
import { isNewRoutine, weekDates } from '@/lib/routine2027';
import type { Block } from '@/lib/schedule';
import type { Extra } from '@/lib/store/types';
import { scheduleFor } from '@/lib/today';
import type { Today } from '@/lib/use-today';

export function Glass({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={`vidro relative min-w-0 p-4 ${className}`}>
      <div className="mb-1 flex min-h-8 items-center justify-between gap-2"><h2 className="font-semibold">{title}</h2>{aside}</div>
      {children}
    </section>
  );
}

const Tick = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <label className="-ml-3 grid size-11 flex-none cursor-pointer place-content-center">
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} aria-label={label} className="peer sr-only" />
    <span aria-hidden className={`bolinha grid size-[22px] place-content-center rounded-full border text-[13px] font-bold peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pri ${on ? 'border-pri bg-pri text-pri-on' : 'border-white/60'}`}>{on && '✓'}</span>
  </label>
);

/** The day's habits. Study is checked task by task, in Estudos, so its row leads there. */
export function Quests({ t }: { t: Today }) {

  const [all, setAll] = useState(false);
  const now = t.now.getHours() * 60 + t.now.getMinutes();
  const every = t.schedule.filter(counts);
  const pending = every.filter(b => !isDone(b, t.rec, t.studyTasks));
  // Keep missed blocks accessible without burying the next action.
  const upcoming = pending.filter(b => toMinutes(b.end) > now);
  const missed = pending.filter(b => toMinutes(b.end) <= now);
  const rows = all ? every : [...upcoming, ...missed].slice(0, 3);
  return (
    <Glass title="Missões do dia" aside={every.length > rows.length || all
      ? <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="min-h-11 text-sm font-semibold text-pri">{all ? 'Mostrar menos' : 'Ver todas'}</button>
      : null}>
      {!rows.length && <p className="text-ink2">Nenhuma missão pendente.</p>}
      <ul className="missions">
        {rows.map((b) => {
          const done = isDone(b, t.rec, t.studyTasks);
          const mine = tasksOf(b, t.studyTasks);
          return (
            <li key={b.key} className="flex min-h-10 items-center">
              {b.kind === 'study'
                ? <span aria-hidden className={`-ml-3 grid size-11 flex-none place-content-center`}><span className={`grid size-[22px] place-content-center rounded-full border text-[13px] font-bold ${done ? 'border-pri bg-pri text-pri-on' : 'border-white/60'}`}>{done && '✓'}</span></span>
                : <Tick on={done} label={`Missão: ${b.title}`} onChange={(on) => t.updateDay(donePatch(b, t.rec, on))} />}
              {linkOf(b) ? <Link href={linkOf(b)!} className={`min-w-0 flex-1 py-1 leading-snug ${done ? 'text-ink3' : ''}`}>{b.title}</Link> : <span className={`min-w-0 flex-1 py-1 leading-snug ${done ? 'text-ink3' : ''}`}>{b.title}</span>}
              <time className="text-sm text-ink2 tabular-nums">{b.start}</time>
              {b.kind === 'study' && mine.length > 0 && <span className="ml-2 text-sm text-ink3">{mine.filter((x) => x.done).length}/{mine.length}</span>}
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}

type Row = { key: string; at?: string; b?: Block; x?: Extra };

export function TodayList({ t, onChange, changed }: { t: Today; onChange: () => void; changed: boolean }) {
  const [all, setAll] = useState(false);
  const now = t.now.getHours() * 60 + t.now.getMinutes();
  const extras = t.rec.extras ?? [];
  const rows: Row[] = [
    ...extras.filter((x) => !x.at).map((x) => ({ key: x.id, x })),
    ...[...t.schedule.map((b) => ({ key: b.key, at: b.start, b })), ...extras.filter((x) => x.at).map((x) => ({ key: x.id, at: x.at, x }))].sort((a, z) => toMinutes(a.at!) - toMinutes(z.at!)),
  ];
  const past = (r: Row) => (r.b ? toMinutes(r.b.end) <= now : r.at ? !!r.x?.done : false);
  const shown = all ? rows : rows.filter((r) => !past(r)).slice(0, 7);
  const setX = (id: string, f: (x: Extra) => Extra | null) => t.updateDay({ extras: extras.flatMap((x) => (x.id === id ? f(x) ?? [] : x)) });
  return (
    <Glass title="Hoje" aside={<button type="button" aria-label="Mudar o dia" onClick={onChange} className="min-h-9 text-sm font-semibold text-pri">Mudar</button>}>
      <ol aria-label="Linha do dia" className="-mx-2 px-2 lg:max-h-52 lg:overflow-y-auto">
        {shown.map(({ key, at, b, x }) => {
          const done = b ? isDone(b, t.rec, t.studyTasks) : x!.done;
          const title = b?.title ?? x!.t;
          const current = !!b && b === t.current;
          const check = b && b.kind !== 'study' && (counts(b) || b.key === 'snack_pm');
          const cls = `min-w-0 flex-1 py-1 leading-snug ${done ? 'text-ink3' : ''} ${current ? 'font-semibold' : ''}`;
          return (
            <li key={key} aria-current={current ? 'time' : undefined} className={`flex min-h-10 items-center ${current ? '-mx-2 rounded-xl bg-white/12 px-2' : ''}`}>
              {b && !check ? <span aria-hidden className="-ml-3 grid size-11 flex-none place-content-center"><span className="h-5 w-1 rounded" style={{ background: colorOf(b) }} /></span>
                : <Tick on={done} label={`${title} ${at ?? ''}`.trim()} onChange={(on) => (b ? t.updateDay(donePatch(b, t.rec, on)) : setX(x!.id, (y) => ({ ...y, done: on })))} />}
              {b && linkOf(b) ? <Link href={linkOf(b)!} className={cls}>{title}</Link> : <span className={cls}>{title}</span>}
              {x && <button type="button" aria-label={`Apagar ${title}`} onClick={() => setX(x.id, () => null)} className="grid size-9 place-content-center text-ink3">×</button>}
              {at && <time className="pl-2 text-sm text-ink3 tabular-nums">{at}</time>}
            </li>
          );
        })}
      </ol>
      <div className="mt-1 flex flex-wrap gap-x-4">
        {(all || shown.length < rows.length) && <button type="button" onClick={() => setAll(!all)} className="min-h-10 text-sm font-semibold text-pri">{all ? 'Mostrar só o que falta' : 'Ver dia inteiro'}</button>}
        {changed && <button type="button" onClick={() => t.updateDay({ variant: 'default', edits: {} })} className="min-h-10 text-sm font-semibold text-pri">Voltar ao padrão</button>}
      </div>
    </Glass>
  );
}

const Art = ({ src, className }: { src: string; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" aria-hidden className={`pointer-events-none absolute object-contain ${className}`} />
);

export function TrainingCard({ t }: { t: Today }) {
  const w = isNewRoutine(t.today) ? WORKOUT_WEEK[t.dayIdx] : null;
  const gym = t.training && !!w;
  const muay = t.schedule.some((b) => b.kind === 'muay');
  const week = weekDates(t.date).map((d) => ({ d, rec: t.day(d) })).filter(({ d, rec }) => scheduleFor(parseIso(d), rec, t.settings).some((b) => b.kind === 'training'));
  return (
    <section aria-label="Treino" className="vidro relative min-h-56 p-4 pl-[46%] lg:pl-[45%]">
      <Object3D name={`corpo-${gym ? w!.id : muay ? 'muay' : 'descanso'}`} className="absolute bottom-1 left-0 h-[104%] w-[46%] [&>*]:object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,.6)]" />
      <h2 className="font-semibold">Treino</h2>
      <p className="text-[32px] leading-tight font-light tabular-nums">{week.filter((x) => x.rec.training).length}<span className="text-base text-ink2"> de {week.length}</span></p>
      <p className="mt-1 text-sm leading-snug text-ink2">{gym ? <><b className="text-ink">{w!.title}</b><br />{w!.focus}</> : 'Hoje é descanso'}{muay && <><br />Muay Thai à noite</>}</p>
      <Link href="/treino" className="pad mt-3 inline-flex items-center">Abrir</Link>
    </section>
  );
}

const ML = TARGETS.fluidsL[0] * 1000;
const litros = (ml: number) => (ml / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export function WaterCard({ t }: { t: Today }) {
  const ml = t.rec.water ?? 0;
  const add = (n: number) => t.updateDay({ water: Math.max(0, ml + n) });
  const level = ml ? Math.max(1, Math.min(10, Math.round((ml / ML) * 10))) : 0;
  return (
    <section aria-label="Água" className="vidro relative min-h-56 p-4 pl-[46%]">
      <Art src={`/inicio/frasco-${level}.webp`} className="bottom-3 left-3 h-[80%] w-[38%] object-bottom" />
      <h2 className="font-semibold">Água</h2>
      <p role="status" className="text-[32px] leading-tight font-light tabular-nums">{litros(ml)}<span className="text-base text-ink2"> L</span></p>
      <p className="text-sm text-ink2">de {litros(ML)} L</p>
      <div className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
        {[200, 300, 500].map((n) => <button key={n} type="button" className={`pad px-0! text-[13px] ${n === 300 ? 'hidden sm:block' : ''}`} aria-label={`Mais ${n} ml de água`} onClick={() => add(n)}>+{n}</button>)}
        <button type="button" className="pad px-0! text-[13px]" aria-label="Menos 200 ml de água" onClick={() => add(-200)}>−200</button>
      </div>
    </section>
  );
}

const KEY = 'caiox:foco';
type Run = { len: number; end: number };
/** Focus timer with sand that falls. Keeps its end time on the device, so leaving the page doesn't stop it. */
export function useFocusTimer(t: Today) {
  const [len, setLen] = useState(25);
  const [run, setRun] = useState<Run | null>(null);
  const [now, setNow] = useState(0);
  const finish = useRef((m: number) => void m);
  finish.current = (m: number) => { t.updateDay({ focus: (t.rec.focus ?? 0) + m }); t.toast(`Foco terminado: ${m} min.`); navigator.vibrate?.(300); };
  useEffect(() => {
    try { const r = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Run | null; if (r?.end) { setRun(r); setLen(r.len); setNow(Date.now()); } } catch { /* starts idle */ }
  }, []);
  useEffect(() => {
    if (!run) return;
    const tick = () => {
      setNow(Date.now());
      if (Date.now() < run.end) return;
      try { localStorage.removeItem(KEY); } catch { /* nothing kept */ }
      setRun(null);
      finish.current(run.len);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [run]);
  const go = (minutes = len) => {
    setLen(minutes);
    const r = run ? null : { len: minutes, end: Date.now() + minutes * 60e3 };
    try { if (r) localStorage.setItem(KEY, JSON.stringify(r)); else localStorage.removeItem(KEY); } catch { /* still runs here */ }
    setNow(Date.now());
    setRun(r);
  };
  return { len, setLen, run, now, go };
}

export function FocusCard({ t, timer }: { t: Today; timer: ReturnType<typeof useFocusTimer> }) {
  const { len, setLen, run, now, go } = timer;
  const left = run ? Math.max(0, Math.ceil((run.end - now) / 1000)) : len * 60;
  const part = run ? 1 - left / (run.len * 60) : 0;
  const mm = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  return (
    <section id="focus" aria-label="Foco" className="vidro relative col-span-2 flex min-h-48 items-center gap-4 p-4 pl-[42%] lg:col-span-1 lg:min-h-0 lg:flex-col lg:justify-end lg:gap-1 lg:p-3 lg:pt-28">
      <Art src={`/inicio/ampulheta-${run ? Math.max(1, Math.round(part * 12)) : 0}.webp`} className="top-[-28px] left-3 h-[calc(100%+12px)] w-[36%] lg:top-[-44px] lg:left-1/2 lg:h-44 lg:w-32 lg:-translate-x-1/2" />
      <div className="w-full text-center">
        <p role="timer" aria-label="Tempo de foco" className="text-[40px] leading-none font-light tabular-nums lg:text-[32px]">{mm}</p>
        <p className="mt-1 text-sm text-ink2">{t.rec.focus ? `${t.rec.focus} min hoje` : 'Foco'}</p>
        <div className="mt-2 flex justify-center gap-1.5">{[5, 25, 50].map((m) => <button key={m} type="button" disabled={!!run} aria-pressed={len === m} aria-label={`${m} minutos`} onClick={() => setLen(m)} className="pad disabled:opacity-50">{m}</button>)}</div>
        <button type="button" onClick={() => go()} className="mt-2 min-h-11 w-full max-w-44 rounded-xl bg-pri-btn font-semibold text-pri-on hover:bg-pri-btn-h">{run ? 'Parar' : 'Iniciar'}</button>
      </div>
    </section>
  );
}

export function WeekStrip({ t, due }: { t: Today; due: number }) {
  return (
    <section aria-label="Semana" className="vidro grid grid-cols-7 gap-1 p-2 lg:grid-cols-9">
      {weekDates(t.date).map((d, i) => {
        const date = parseIso(d), rec = t.day(d), blocks = scheduleFor(date, rec, t.settings);
        const pct = d > t.today ? null : dayProgress(blocks, rec, t.week.days[i].tasks).pct;
        const plan = [isNewRoutine(d) && blocks.some((b) => b.kind === 'training') && WORKOUT_WEEK[i]?.title, blocks.some((b) => b.kind === 'muay') && 'Muay Thai'].filter(Boolean) as string[];
        return (
          <Link key={d} href="/calendario" aria-label={`${DIAS[i]}, dia ${date.getDate()}${plan.length ? `: ${plan.join(' e ')}` : ''}${pct !== null ? `, ${pct}% feito` : ''}`} aria-current={d === t.today ? 'date' : undefined}
            className={`grid content-start justify-items-center gap-0.5 rounded-2xl px-1 py-2 text-center lg:justify-items-start lg:px-3 lg:text-left ${d === t.today ? 'bg-white/22' : 'hover:bg-white/10'}`}>
            <span className="text-[13px] text-ink2">{d === t.today ? 'Hoje' : DIAS[i].slice(0, 3)}</span>
            <b className="text-lg leading-tight">{date.getDate()}</b>
            <span className="hidden min-h-10 text-sm leading-tight text-ink2 lg:block">{plan.map((x) => <span key={x} className="block">{x}</span>)}</span>
            <span className="mt-1 h-1 w-full overflow-hidden rounded bg-white/20"><span className="block h-full bg-pri" style={{ width: `${pct ?? 0}%` }} /></span>
          </Link>
        );
      })}
      <Link href={due ? '/revisao' : '/estudos'} className="col-span-7 grid content-center rounded-2xl border border-pri/50 bg-pri-bg/80 px-4 py-2 lg:col-span-2">
        <span className="text-sm text-ink2">{due ? 'Revisar' : 'Estudo'}</span>
        <b>{due ? `${due} ${due === 1 ? 'cartão' : 'cartões'} para lembrar` : 'Ver as tarefas de hoje'}</b>
      </Link>
    </section>
  );
}
