'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EXERCISES, type WorkoutItem } from '@/content/workouts';
import { history, lastSets, shouldRaise } from '@/lib/lifts';
import type { LiftLog, LiftSet } from '@/lib/types';
import { ExercisePhoto } from './ExercisePhoto';
import { LoadChart } from './LoadChart';

const box = 'min-h-12 w-full rounded-lg border border-ln-in bg-sf px-2 text-center text-lg font-semibold tabular-nums';
const br = (n: number) => String(n).replace('.', ',');
const num = (s: string) => Number(s.replace(',', '.'));

/** One exercise: how to do it, last load, today's sets and the load chart. */
export function ExerciseCard({ item, n, sets, date, lifts, saved, chosen, onSwap, onSave }: {
  item: WorkoutItem; n: number; sets: number; date: string; lifts: Record<string, LiftLog>; saved: LiftSet[];
  chosen: string; onSwap: (id: string) => void; onSave: (s: LiftSet[]) => void;
}) {
  const ex = EXERCISES[chosen];
  const last = lastSets(lifts, chosen, date);
  const raise = shouldRaise(last, item.max, 2);
  const unit = ex.timed ? 's' : 'kg';
  const points = history(lifts, chosen);
  const [kg, setKg] = useState('');
  const [reps, setReps] = useState('');
  useEffect(() => { setKg(''); setReps(''); }, [chosen]);
  const prev = saved.at(-1) ?? last?.[0];
  const full = saved.length >= sets;
  const others = [item.ex, ...EXERCISES[item.ex].alt].filter((x) => x !== chosen);

  const add = () => {
    const k = kg === '' ? (prev?.kg ?? (ex.body ? 0 : NaN)) : num(kg);
    const r = ex.timed ? 1 : reps === '' ? (prev?.reps ?? NaN) : num(reps);
    if (!Number.isFinite(k) || !Number.isFinite(r) || k < 0 || r <= 0) return;
    onSave([...saved, { kg: k, reps: r }]);
  };

  return (
    <article aria-label={ex.name} className={`rounded-xl border bg-sf ${full ? 'border-ok' : 'border-ln'}`}>
      <div className="flex gap-3 p-3">
        <div className="w-32 flex-none"><ExercisePhoto ex={ex} /></div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-tight font-bold">{n}. {ex.name}</h3>
          <p className="text-sm text-ink3">{ex.muscles}</p>
          <p className="mt-1 font-semibold">{sets} × {item.min} a {item.max}{ex.timed ? ' s' : ''} <span className="font-normal text-ink3">· descanso {item.rest}&nbsp;s</span></p>
          {last && <p className="text-sm text-ink2">Última vez: {last.map((s) => (ex.timed ? `${s.kg} s` : `${br(s.kg)} kg × ${s.reps}`)).join(' · ')}</p>}
          {raise && !ex.timed && !ex.body && <p className="text-sm font-semibold text-ok-tx">Você completou tudo: suba um pouco a carga.</p>}
        </div>
      </div>

      <div className="grid gap-2 border-t border-ln p-3">
        {saved.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Séries feitas">
            {saved.map((s, i) => (
              <li key={i}><button type="button" onClick={() => onSave(saved.filter((_, j) => j !== i))} aria-label={`Apagar série ${i + 1}`} className="min-h-11 rounded-lg bg-ok-bg px-3 font-semibold text-ok-tx">✓ {ex.timed ? `${s.kg} s` : `${br(s.kg)} kg × ${s.reps}`} <span aria-hidden className="opacity-60">✕</span></button></li>
            ))}
          </ul>
        )}
        <div className={`grid items-end gap-2 ${ex.timed ? 'grid-cols-[1fr_auto]' : 'grid-cols-[1fr_1fr_auto]'}`}>
          <label className="grid gap-1 text-sm font-semibold text-ink2">{ex.timed ? 'Segundos' : 'Carga (kg)'}
            <input inputMode="decimal" className={box} value={kg} placeholder={prev ? br(prev.kg) : ex.body ? '0' : ''} onChange={(e) => setKg(e.target.value)} />
          </label>
          {!ex.timed && <label className="grid gap-1 text-sm font-semibold text-ink2">Repetições
            <input inputMode="numeric" className={box} value={reps} placeholder={prev ? String(prev.reps) : ''} onChange={(e) => setReps(e.target.value)} />
          </label>}
          <Button variant={full ? 'secondary' : 'primary'} className="min-h-12" onClick={add}>{full ? 'Série extra' : `Série ${saved.length + 1}`}</Button>
        </div>
      </div>

      <details className="group border-t border-ln">
        <summary className="flex min-h-12 cursor-pointer list-none items-center px-4 font-semibold text-pri [&::-webkit-details-marker]:hidden">Como fazer, trocar e evolução <span aria-hidden className="ml-auto group-open:rotate-180">▾</span></summary>
        <div className="grid gap-4 px-4 pb-4">
          <ExercisePhoto ex={ex} />
          <ul className="grid list-disc gap-1 pl-5">{ex.cues.map((c) => <li key={c}>{c}</li>)}</ul>
          <a className="inline-flex min-h-11 w-fit items-center rounded-lg border border-ln px-4 font-semibold" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`como fazer ${ex.name} execução correta`)}`}>Procurar vídeo no YouTube ↗</a>
          {others.length > 0 && (
            <div>
              <h4 className="mb-2 font-bold">Não tem na academia? Troque por:</h4>
              <div className="grid grid-cols-2 gap-2">
                {others.map((o) => (
                  <button key={o} type="button" onClick={() => onSwap(o)} className="rounded-lg border border-ln p-2 text-left text-sm font-semibold hover:bg-sf2"><ExercisePhoto ex={EXERCISES[o]} still /><span className="mt-1 block">{EXERCISES[o].name}</span></button>
                ))}
              </div>
            </div>
          )}
          <div>
            <h4 className="mb-1 font-bold">Evolução</h4>
            {points.length ? <LoadChart points={points} unit={unit} /> : <p className="text-ink2">Registre a primeira série para começar o gráfico.</p>}
          </div>
        </div>
      </details>
    </article>
  );
}
