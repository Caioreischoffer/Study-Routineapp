'use client';
import { useState } from 'react';
import { ExerciseCard } from '@/components/treino/ExerciseCard';
import { ExercisePhoto } from '@/components/treino/ExercisePhoto';
import { LoadChart } from '@/components/treino/LoadChart';
import { Button } from '@/components/ui/Button';
import { Object3D } from '@/components/ui/Object3D';
import { Pill } from '@/components/ui/Pill';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Section } from '@/components/ui/Section';
import { EXERCISES, setsFor, WORKOUT_WEEK } from '@/content/workouts';
import { DIAS } from '@/lib/date';
import { history } from '@/lib/lifts';
import { isNewRoutine } from '@/lib/routine2027';
import type { LiftLog } from '@/lib/types';
import type { Today } from '@/lib/use-today';

const CHIP = WORKOUT_WEEK.flatMap((w) => (w ? [w.title] : []));

export function Workout2027({ t }: { t: Today }) {
  const [day, setDay] = useState(t.dayIdx > 4 ? 0 : t.dayIdx);
  const w = WORKOUT_WEEK[day]!;
  const live = day === t.dayIdx && isNewRoutine(t.today);
  const log: LiftLog = (live ? t.lifts[t.today] : undefined) ?? { date: t.today, workout: w.id, sets: {} };
  const sets = setsFor(live ? t.today : t.today < '2027-01-04' ? '2027-01-04' : t.today);
  const pick = (ex: string) => log.swaps?.[ex] ?? ex;
  const total = w.items.length * sets;
  const done = w.items.reduce((n, i) => n + Math.min(sets, log.sets[pick(i.ex)]?.length ?? 0), 0);
  const tracked = Object.keys(EXERCISES).filter((e) => history(t.lifts, e).length > 1);
  const [ex, setEx] = useState('');
  const shown = ex || tracked[0];

  return (
    <>
      <nav aria-label="Treino da semana" className="grid grid-cols-5 gap-1">
        {CHIP.map((c, i) => (
          <button key={c} type="button" aria-pressed={i === day} onClick={() => setDay(i)} className={`min-h-14 rounded-lg border px-0.5 text-[13px] leading-tight font-semibold ${i === day ? 'border-pri-btn bg-pri-btn text-pri-on' : 'vidrinho text-ink2'}`}>
            <span className="block text-xs font-normal">{DIAS[i].slice(0, 3)}{i === t.dayIdx && ' · hoje'}</span>{c}
          </button>
        ))}
      </nav>
      <div className="vidro relative grid min-h-52 content-center gap-2 p-5 pl-[42%] sm:pl-64">
        <Object3D name={`corpo-${w.id}`} className="absolute bottom-2 left-3 h-[106%] w-[34%] drop-shadow-[0_8px_16px_rgba(0,0,0,.6)] [&>*]:object-bottom sm:left-8 sm:w-44" />
        <p className="text-sm text-ink2">{w.items.length} exercícios, {sets} séries cada</p>
        <h2 className="text-2xl leading-tight font-light">{w.focus}</h2>
        {sets === 2 && <span><Pill tone="ok">carga leve</Pill></span>}
        {live && <ProgressBar value={(done / total) * 100} tone="ok" label={`${done} de ${total} séries feitas`} />}
      </div>
      <div className={`grid items-start gap-3 ${live ? 'sm:grid-cols-2' : 'grid-cols-2 lg:grid-cols-3'}`}>
        {w.items.map((it, i) => live ? (
          <ExerciseCard key={it.ex} item={it} n={i + 1} sets={sets} date={t.today} lifts={t.lifts} chosen={pick(it.ex)} saved={log.sets[pick(it.ex)] ?? []}
            onSwap={(o) => t.saveLift({ ...log, swaps: { ...log.swaps, [it.ex]: o } })}
            onSave={(s) => t.saveLift({ ...log, workout: w.id, sets: { ...log.sets, [pick(it.ex)]: s } })} />
        ) : (
          <Preview key={it.ex} name={it.ex} line={`${sets} × ${it.min}–${it.max}${EXERCISES[it.ex].timed ? ' s' : ''}`} n={i + 1} />
        ))}
      </div>
      {live && <Button variant={t.rec.training ? 'secondary' : 'primary'} className="min-h-14 text-lg" onClick={() => { t.updateDay({ training: !t.rec.training }); if (!t.rec.training) t.toast('Treino concluído. Boa!'); }}>{t.rec.training ? '✓ Treino concluído (desfazer)' : 'Concluir treino'}</Button>}
      {shown && (
        <Section title="Evolução">
          <div className="grid gap-3 p-4">
            <select aria-label="Exercício" value={shown} onChange={(e) => setEx(e.target.value)} className="min-h-11 rounded-lg border border-ln-in bg-sf px-3">{tracked.map((e) => <option key={e} value={e}>{EXERCISES[e].name}</option>)}</select>
            <LoadChart points={history(t.lifts, shown)} unit={EXERCISES[shown].timed ? 's' : 'kg'} />
          </div>
        </Section>
      )}
    </>
  );
}

function Preview({ name, line, n }: { name: string; line: string; n: number }) {
  const ex = EXERCISES[name];
  return (
    <article aria-label={ex.name} className="relative overflow-hidden vidro">
      <ExercisePhoto ex={ex} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10 text-white"><h3 className="leading-tight font-bold">{n}. {ex.name}</h3><p className="text-sm">{line}</p></div>
    </article>
  );
}
