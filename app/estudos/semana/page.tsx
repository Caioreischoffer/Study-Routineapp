'use client';
import { Hero } from '@/components/ui/Hero';
import { useState } from 'react';
import { EstudosTabs } from '@/components/estudos/EstudosTabs';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { CheckRow } from '@/components/ui/CheckRow';
import { Dialog } from '@/components/ui/Dialog';
import { Pill } from '@/components/ui/Pill';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useAppData, weekIdOf } from '@/lib/app-data';
import { addDays, DIAS, iso, parseIso, shortDate, weekdayIndex } from '@/lib/date';
import { dueCards } from '@/lib/srs';
import { skippedReview, studyProgressWeek } from '@/lib/study-progress';
import { toggleTask } from '@/lib/today';
import type { Day, Week } from '@/lib/types';
import { assignLessons, dayStatus, templateWeek, weekPercent } from '@/lib/week';

const field = 'min-h-11 w-full rounded-lg border border-ln-in bg-sf px-3 py-2 text-base text-ink';

function StatusPill({ d }: { d: Day }) {
  const s = dayStatus(d);
  const n = d.tasks.filter((t) => t.done).length;
  if (s === 'done') return <Pill tone="ok">Concluído</Pill>;
  if (s === 'partial') return <Pill tone="wn">Parcial · {n}/{d.tasks.length}</Pill>;
  if (s === 'off') return <Pill>Dia livre</Pill>;
  if (s === 'empty') return <Pill>Sem tarefas</Pill>;
  return <Pill>Não iniciado</Pill>;
}

export default function SemanaPage() {
  const d = useAppData();
  const thisWeek = weekIdOf(d.now);
  const [id, setId] = useState(thisWeek);
  const [plan, setPlan] = useState(false);
  const w = d.week(id);
  const progress = studyProgressWeek(w, d.cards, d.today);
  const a = assignLessons(progress, d.courses, undefined, id === thisWeek ? weekdayIndex(d.now) : 0);
  const mon = parseIso(id);

  const save = (next: Week) => d.saveWeek(next);
  const toggle = (i: number, j: number, on: boolean) => {
    const r = toggleTask(w, a, d.courses, i, j, on);
    save(r.week);
    if (r.course) d.saveCourse(r.course);
  };
  const remove = async (i: number, j: number) => {
    const title = a.days[i].tasks[j].view.title;
    if (!(await d.confirm({ title: 'Remover tarefa?', body: `“${title}” sai de ${DIAS[i]}. Isso não pode ser desfeito.` }))) return;
    const next = structuredClone(w);
    next.days[i].tasks.splice(j, 1);
    save(next);
    d.toast('Tarefa removida.');
  };
  const addTask = (i: number, title: string, m: number) => {
    const next = structuredClone(w);
    next.days[i].tasks.push({ t: title, m, done: false, kind: 'other' });
    next.days[i].off = false;
    save(next);
  };

  const note = w.planned ? (w.focus ? `Foco: ${w.focus}` : 'Semana planejada.') : id < thisWeek ? 'Nada foi registrado nesta semana. Abaixo está só o modelo, não o que aconteceu.' : 'Modelo sugerido. Marque ou edite algo e ela fica salva.';

  return (
    <div className="grid gap-4">
      <EstudosTabs />
      <Hero art="calendario" eyebrow="Semana" title={`${shortDate(mon)} a ${shortDate(addDays(mon, 6))}`} sub={note}>
          <Button aria-label="Semana anterior" onClick={() => setId(iso(addDays(mon, -7)))}>‹</Button>
          <Button onClick={() => setId(thisWeek)}>Atual</Button>
          <Button aria-label="Próxima semana" onClick={() => setId(iso(addDays(mon, 7)))}>›</Button>
          <Button variant="primary" onClick={() => setPlan(true)}>Planejar semana</Button>
      </Hero>
      <div className="grid gap-1"><p className="text-sm text-ink3">{weekPercent(progress)}% da semana</p><ProgressBar value={weekPercent(progress)} label="Progresso da semana" /></div>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-ink2">
        <Checkbox checked={!!d.settings.uni} onChange={(e) => d.saveSettings({ ...d.settings, uni: e.target.checked })} />Faculdade em aula
      </label>

      <div className="overflow-hidden vidro">
        {a.days.map((day, i) => {
          const date = addDays(mon, i);
          const isToday = iso(date) === d.today;
          return (
            <details key={`${id}-${i}`} open={isToday} className="border-t border-ln first:border-t-0">
              <summary className={`grid min-h-14 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden ${isToday ? 'bg-pri-bg' : ''}`}>
                <span><b>{DIAS[i]}</b>{isToday && <span className="font-semibold text-pri-tx"> · hoje</span>}<span className="block text-sm text-ink3">{shortDate(date)} · {day.f}</span></span>
                <StatusPill d={{ ...day, tasks: day.tasks.filter(x => !skippedReview(x)) }} />
              </summary>
              <ul className="border-t border-ln">
                {day.tasks.map((x, j) => skippedReview(x) ? (
                  <li key={j} className="flex min-h-14 items-center gap-3 border-t border-ln px-4 text-ink2">
                    <span className="text-[#e5bd75]">✓</span>{isToday ? 'Nada para revisar hoje' : 'Nada para revisar'}
                    <button type="button" aria-label={`Remover ${x.view.title}`} onClick={() => remove(i, j)} className="ml-auto size-11">×</button>
                  </li>
                ) : (
                  <CheckRow key={j} label={x.view.title} checked={x.done} onChange={(on) => toggle(i, j, on)}
                    meta={`${x.m} min${x.view.source ? ` · ${x.view.source}` : ''}`}
                    right={<button type="button" aria-label={`Remover ${x.view.title}`} onClick={() => remove(i, j)} className="grid size-11 place-content-center rounded-lg text-xl text-ink3 hover:bg-dg-bg hover:text-dg-tx">×</button>} />
                ))}
                {!day.tasks.length && <li className="px-4 py-3 text-ink2">Dia livre.</li>}
              </ul>
              <form
                className="grid grid-cols-[1fr_84px_44px] gap-2 border-t border-ln px-4 py-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const title = (f.elements.namedItem('t') as HTMLInputElement).value.trim();
                  const m = Math.max(5, Number((f.elements.namedItem('m') as HTMLInputElement).value) || 30);
                  if (title) { addTask(i, title, m); f.reset(); }
                }}
              >
                <input name="t" placeholder="Adicionar tarefa" aria-label={`Nova tarefa de ${DIAS[i]}`} className={field} />
                <input name="m" type="number" min={5} step={5} defaultValue={30} aria-label="Minutos" className={field} />
                <Button type="submit" aria-label="Adicionar" className="px-0">+</Button>
              </form>
            </details>
          );
        })}
      </div>

      <PlanDialog open={plan} onClose={() => setPlan(false)} onCreated={(nid) => { setPlan(false); setId(nid); }} />
    </div>
  );
}

function PlanDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const d = useAppData();
  const cur = d.week(weekIdOf(d.now));
  const [win, setWin] = useState('');
  const [block, setBlock] = useState('');
  const [focus, setFocus] = useState('');
  const [off, setOff] = useState<boolean[]>(Array(7).fill(false));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    d.saveWeek({ ...cur, review: { win: win.trim(), block: block.trim() } });
    const nid = iso(addDays(parseIso(cur.id), 7));
    const next = d.weeks[nid] ? structuredClone(d.weeks[nid]) : templateWeek(nid, d.settings.uni);
    off.forEach((o, i) => { if (o) next.days[i] = { f: 'Dia livre', tasks: [], life: next.days[i].life ?? {}, off: true }; });
    if (focus.trim()) next.focus = focus.trim();
    d.saveWeek(next);
    d.toast('Próxima semana criada.');
    onCreated(nid);
  };

  return (
    <Dialog open={open} onClose={onClose} title="Planejar a próxima semana">
      <form onSubmit={submit} className="grid gap-3">
        <p className="text-ink2">Esta semana: {weekPercent(studyProgressWeek(cur, d.cards, d.today))}% feita e {dueCards(d.cards, d.today).length} cartões vencidos. Revise os cartões antes de planejar.</p>
        <label className="grid gap-1 font-semibold text-ink2">O que deu certo nesta semana?<textarea rows={2} value={win} onChange={(e) => setWin(e.target.value)} className={field} /></label>
        <label className="grid gap-1 font-semibold text-ink2">O que travou e o que muda?<textarea rows={2} value={block} onChange={(e) => setBlock(e.target.value)} className={field} /></label>
        <label className="grid gap-1 font-semibold text-ink2">Foco da próxima semana<input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Ex.: terminar a semana 2 do CS50P" className={field} /></label>
        <fieldset>
          <legend className="font-semibold text-ink2">Dias sem estudo</legend>
          <div className="flex flex-wrap gap-x-4">
            {DIAS.map((name, i) => (
              <label key={name} className="flex min-h-11 items-center gap-2">
                <Checkbox checked={off[i]} onChange={(e) => setOff(off.map((x, k) => (k === i ? e.target.checked : x)))} aria-label={name} />{name}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" variant="primary">Criar próxima semana</Button></div>
      </form>
    </Dialog>
  );
}
