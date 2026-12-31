'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { EXERCISES, type WorkoutItem } from '@/content/workouts';
import { history, lastSets, shouldRaise } from '@/lib/lifts';
import type { LiftLog, LiftSet } from '@/lib/types';
import { ExercisePhoto } from './ExercisePhoto';
import { LoadChart } from './LoadChart';

const br = (n: number) => String(n).replace('.', ',');
const num = (s: string) => Number(s.replace(',', '.'));

function Stepper({ label, value, step, onChange, unit }: { label: string; value: string; step: number; onChange: (v: string) => void; unit: string }) {
  const bump = (d: number) => onChange(br(Math.max(0, Math.round(((num(value) || 0) + d) * 10) / 10)));
  const b = 'grid h-14 w-11 flex-none place-content-center text-2xl font-bold text-ink2 active:bg-sf2';
  return (
    <div className="flex min-w-0 items-center rounded-xl border border-ln bg-bg">
      <button type="button" className={b} aria-label={`Menos ${label.toLowerCase()}`} onClick={() => bump(-step)}>−</button>
      <label className="min-w-0 flex-1 text-center">
        <input aria-label={label} inputMode="decimal" value={value} placeholder="0" onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-center text-2xl leading-none font-bold tabular-nums outline-none" />
        <span aria-hidden className="block text-xs text-ink3">{unit}</span>
      </label>
      <button type="button" className={b} aria-label={`Mais ${label.toLowerCase()}`} onClick={() => bump(step)}>+</button>
    </div>
  );
}

/** One exercise: moving photo, target, sets as dots, and one button. Everything else is behind "?". */
export function ExerciseCard({ item, n, sets, date, lifts, saved, chosen, onSwap, onSave }: {
  item: WorkoutItem; n: number; sets: number; date: string; lifts: Record<string, LiftLog>; saved: LiftSet[];
  chosen: string; onSwap: (id: string) => void; onSave: (s: LiftSet[]) => void;
}) {
  const ex = EXERCISES[chosen];
  const last = lastSets(lifts, chosen, date);
  const raise = !ex.timed && !ex.body && shouldRaise(last, item.max, 2);
  const start = saved.at(-1) ?? last?.[0];
  const [kg, setKg] = useState(start ? br(start.kg) : '');
  const [reps, setReps] = useState(String(start?.reps ?? item.min));
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const s = lastSets(lifts, chosen, date)?.[0];
    setKg(s ? br(s.kg) : '');
    setReps(String(s?.reps ?? item.min));
  }, [chosen]);
  const points = history(lifts, chosen);
  const others = [item.ex, ...EXERCISES[item.ex].alt].filter((x) => x !== chosen);
  const full = saved.length >= sets;

  const add = () => {
    const k = kg === '' && ex.body ? 0 : num(kg);
    const r = ex.timed ? 1 : num(reps);
    if (kg === '' && !ex.body || !Number.isFinite(k) || !Number.isFinite(r) || r <= 0) return;
    onSave([...saved, { kg: k, reps: r }]);
  };

  return (
    <article aria-label={ex.name} className={`overflow-hidden rounded-2xl border-2 bg-sf ${full ? 'border-ok' : 'border-ln'}`}>
      <div className="relative">
        <ExercisePhoto ex={ex} />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-12 text-white">
          <h3 className="text-xl leading-tight font-bold">{n}. {ex.name}</h3>
          <p className="font-semibold">{sets} × {item.min}–{item.max}{ex.timed && ' s'}{last && ` · antes ${br(last[0].kg)} ${ex.timed ? 's' : 'kg'}`}{raise && ' ⬆️'}</p>
        </div>
        <button type="button" onClick={() => setHelp(true)} aria-label={`Ajuda com ${ex.name}`} className="absolute top-2 right-2 grid size-11 place-content-center rounded-full bg-black/60 text-xl font-bold text-white">?</button>
      </div>
      <div className="grid gap-3 p-3">
        <div className={`grid gap-2 ${ex.timed ? '' : 'grid-cols-2'}`}>
          <Stepper label={ex.timed ? 'Segundos' : 'Carga (kg)'} unit={ex.timed ? 'segundos' : 'kg'} step={ex.timed ? 5 : 2.5} value={kg} onChange={setKg} />
          {!ex.timed && <Stepper label="Repetições" unit="vezes" step={1} value={reps} onChange={setReps} />}
        </div>
        <div className="flex items-center gap-2">
          <ul aria-label="Séries" className="flex flex-1 flex-wrap gap-2">
            {Array.from({ length: Math.max(sets, saved.length) }, (_, i) => saved[i] ? (
              <li key={i}><button type="button" onClick={() => onSave(saved.filter((_, j) => j !== i))} aria-label={`Apagar série ${i + 1}: ${br(saved[i].kg)} ${ex.timed ? 'segundos' : `kg, ${saved[i].reps} vezes`}`} className="grid size-11 place-content-center rounded-full bg-ck text-lg font-bold text-white">✓</button></li>
            ) : <li key={i} aria-label={`Série ${i + 1} a fazer`} className="grid size-11 place-content-center rounded-full border-2 border-dashed border-ln-in font-bold text-ink3">{i + 1}</li>)}
          </ul>
          <Button variant={full ? 'secondary' : 'primary'} className="min-h-12 px-5 text-lg" aria-label={`Série ${saved.length + 1} feita`} onClick={add}>{full ? '+1' : 'Feito'}</Button>
        </div>
      </div>

      <Dialog open={help} onClose={() => setHelp(false)} title={ex.name}>
        <ExercisePhoto ex={ex} />
        <ul className="grid gap-1">{ex.cues.map((c) => <li key={c}>✓ {c}</li>)}</ul>
        <a className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ln px-4 font-semibold" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`como fazer ${ex.name} execução correta`)}`}>▶ Ver vídeo</a>
        {points.length > 0 && <LoadChart points={points} unit={ex.timed ? 's' : 'kg'} />}
        {others.length > 0 && (
          <div>
            <h4 className="mb-2 font-bold">Não tem a máquina? Troque:</h4>
            <div className="grid grid-cols-2 gap-2">{others.map((o) => <button key={o} type="button" onClick={() => { onSwap(o); setHelp(false); }} className="rounded-lg border border-ln p-2 text-left text-sm font-semibold hover:bg-sf2"><ExercisePhoto ex={EXERCISES[o]} still /><span className="mt-1 block">{EXERCISES[o].name}</span></button>)}</div>
          </div>
        )}
        <Button onClick={() => setHelp(false)}>Fechar</Button>
      </Dialog>
    </article>
  );
}
