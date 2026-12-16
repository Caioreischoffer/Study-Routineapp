'use client';
import { useState } from 'react';
import { EstudosTabs } from '@/components/estudos/EstudosTabs';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Dialog } from '@/components/ui/Dialog';
import { Pill, type Tone } from '@/components/ui/Pill';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { seedCourses } from '@/content';
import { useAppData } from '@/lib/app-data';
import type { Course, CourseStatus } from '@/lib/types';

const STATUS: Record<CourseStatus, [Tone, string]> = {
  ativo: ['pr', 'Ativo'], apoio: ['nu', 'Apoio'], recesso: ['wn', 'Pausado (recesso)'], estacionado: ['nu', 'Estacionado'], 'concluído': ['ok', 'Concluído'],
};
const ORDER = Object.keys(STATUS) as CourseStatus[];
const field = 'min-h-11 w-full rounded-lg border border-ln-in bg-sf px-3 py-2 text-base text-ink';
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

function progress(c: Course) {
  const all = [...c.aulas, ...c.prat];
  return all.length ? Math.round((all.filter((x) => x.done).length / all.length) * 100) : (c.pct ?? 0);
}
function nextLesson(c: Course) {
  return c.aulas.find((x) => !x.done)?.t ?? c.prat.find((x) => !x.done)?.t ?? c.next ?? '';
}

export default function CursosPage() {
  const d = useAppData();
  const [filter, setFilter] = useState<'agora' | 'depois' | 'todos'>('agora');
  const [creating, setCreating] = useState(false);
  const missing = seedCourses().filter((s) => !d.courses.some((c) => c.id === s.id));
  const active = d.courses.filter((c) => c.st === 'ativo').length;
  const shown = d.courses
    .filter((c) => filter === 'todos' || (filter === 'agora' ? ['ativo', 'apoio', 'recesso'] : ['estacionado', 'concluído']).includes(c.st))
    .sort((a, b) => ORDER.indexOf(a.st) - ORDER.indexOf(b.st) || a.o - b.o);

  const seed = () => {
    missing.forEach((c) => d.saveCourse(c));
    d.toast(`${missing.length} curso${missing.length > 1 ? 's' : ''} adicionado${missing.length > 1 ? 's' : ''}.`);
  };
  const remove = async (c: Course) => {
    if (!(await d.confirm({ title: 'Apagar curso?', body: `“${c.name}” e as listas de aulas dele serão apagados. Tarefas ligadas a ele voltam ao texto genérico. Isso não pode ser desfeito.` }))) return;
    d.deleteCourse(c.id);
    d.toast('Curso apagado.');
  };

  return (
    <div className="grid gap-4">
      <EstudosTabs />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pri-tx">Cursos</p>
          <h1 className="text-[28px] font-bold md:text-[34px]">Seus cursos</h1>
          <p className="text-ink2">No máximo 2 ativos + faculdade.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div role="group" aria-label="Filtro" className="flex rounded-lg border border-ln bg-sf2 p-1">
            {(['agora', 'depois', 'todos'] as const).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`min-h-11 rounded-md px-3 font-semibold capitalize ${filter === f ? 'bg-sf text-pri' : 'text-ink2'}`}>{f}</button>
            ))}
          </div>
          <Button variant="primary" onClick={() => setCreating(true)}>Novo curso</Button>
        </div>
      </header>

      {active > 2 && <p className="w-fit"><Pill tone="wn" dot={false}>Você tem {active} cursos ativos. Passe algum para apoio ou estacionado.</Pill></p>}
      {missing.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-pri-bg p-4 font-semibold text-pri-tx">
          <span>As tarefas da semana usam {missing.length} curso{missing.length > 1 ? 's' : ''} que ainda não existe{missing.length > 1 ? 'm' : ''} aqui: {missing.map((s) => s.name.split(' —')[0]).join(', ')}.</span>
          <Button variant="primary" onClick={seed}>Adicionar cursos do plano</Button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-ln bg-sf">
        {shown.map((c) => <CourseRow key={c.id} c={c} onDelete={() => remove(c)} />)}
        {!shown.length && <p className="p-4 text-ink2">{d.courses.length ? 'Nenhum curso neste filtro.' : 'Nenhum curso ainda. Use “Novo curso” ou adicione os cursos do plano.'}</p>}
      </div>
      <CourseDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

function CourseRow({ c, onDelete }: { c: Course; onDelete: () => void }) {
  const d = useAppData();
  const [tone, label] = STATUS[c.st] ?? ['nu', c.st];
  const save = (patch: Partial<Course>) => d.saveCourse({ ...c, ...patch });
  const has = (['aulas', 'prat'] as const).filter((k) => c[k].length);
  return (
    <details className="border-t border-ln first:border-t-0">
      <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <b>{c.name}</b><span className="block text-sm text-ink3">{c.plat}</span>
          <span className="mt-2 grid grid-cols-[1fr_42px] items-center gap-2 text-sm font-bold"><ProgressBar value={progress(c)} label={`Progresso de ${c.name}`} />{progress(c)}%</span>
          {nextLesson(c) && <span className="block text-sm text-ink3">Próxima: {nextLesson(c)}</span>}
        </span>
        <Pill tone={tone}>{label}</Pill>
      </summary>
      <div className="grid gap-4 border-t border-ln p-4">
        <label className="grid max-w-xs gap-1 font-semibold text-ink2">Status
          <select value={c.st} onChange={(e) => save({ st: e.target.value as CourseStatus })} className={field}>
            {ORDER.map((s) => <option key={s} value={s}>{STATUS[s][1]}</option>)}
          </select>
        </label>
        {has.map((k) => (
          <div key={k}>
            <p className="mb-1 font-semibold text-ink2">{k === 'aulas' ? 'Aulas' : 'Exercícios'}: marque o que já fez</p>
            <ul className="columns-1 gap-6 md:columns-2">
              {c[k].map((x, j) => (
                <li key={j} className="break-inside-avoid">
                  <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <Checkbox checked={x.done} onChange={(e) => save({ [k]: c[k].map((y, i) => (i === j ? { ...y, done: e.target.checked } : y)) })} />{x.t}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {c.source !== 'content' && <EditLists c={c} />}
        <div className="flex justify-end"><Button onClick={onDelete} aria-label={`Apagar ${c.name}`}>Apagar curso</Button></div>
      </div>
    </details>
  );
}

function EditLists({ c }: { c: Course }) {
  const d = useAppData();
  const [aulas, setAulas] = useState(c.aulas.map((x) => x.t).join('\n'));
  const [prat, setPrat] = useState(c.prat.map((x) => x.t).join('\n'));
  const keep = (list: Course['aulas'], text: string) => {
    const old = new Map(list.map((x) => [x.t, x]));
    return lines(text).map((t) => old.get(t) ?? { t, done: false });
  };
  return (
    <details>
      <summary className="min-h-11 cursor-pointer font-semibold text-pri">{c.aulas.length ? 'Editar listas de aulas' : 'Colar a lista de aulas deste curso'}</summary>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 font-semibold text-ink2">Aulas, uma por linha<textarea rows={6} value={aulas} onChange={(e) => setAulas(e.target.value)} className={field} /></label>
        <label className="grid gap-1 font-semibold text-ink2">Exercícios, um por linha (opcional)<textarea rows={6} value={prat} onChange={(e) => setPrat(e.target.value)} className={field} /></label>
      </div>
      <div className="mt-2 flex justify-end">
        <Button onClick={() => { d.saveCourse({ ...c, aulas: keep(c.aulas, aulas), prat: keep(c.prat, prat) }); d.toast(`Listas de “${c.name}” salvas.`); }}>Salvar listas</Button>
      </div>
    </details>
  );
}

function CourseDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const d = useAppData();
  const [name, setName] = useState('');
  const [plat, setPlat] = useState('');
  const [aulas, setAulas] = useState('');
  const activeCount = d.courses.filter((c) => c.st === 'ativo').length;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'curso';
    d.saveCourse({ id: `${slug}-${Math.random().toString(36).slice(2, 6)}`, name: name.trim(), plat: plat.trim(), st: activeCount >= 2 ? 'apoio' : 'ativo', o: d.courses.length + 1, aulas: lines(aulas).map((t) => ({ t, done: false })), prat: [] });
    d.toast(`Curso “${name.trim()}” criado.`);
    setName(''); setPlat(''); setAulas('');
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Novo curso">
      <form onSubmit={submit} className="grid gap-3">
        <label className="grid gap-1 font-semibold text-ink2">Nome<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Git na prática" className={field} /></label>
        <label className="grid gap-1 font-semibold text-ink2">Plataforma<input value={plat} onChange={(e) => setPlat(e.target.value)} placeholder="Ex.: Alura, Udemy" className={field} /></label>
        <label className="grid gap-1 font-semibold text-ink2">Aulas, uma por linha (opcional)<textarea rows={5} value={aulas} onChange={(e) => setAulas(e.target.value)} placeholder="Pode colar a lista do curso aqui" className={field} /></label>
        <div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" variant="primary">Criar curso</Button></div>
      </form>
    </Dialog>
  );
}
