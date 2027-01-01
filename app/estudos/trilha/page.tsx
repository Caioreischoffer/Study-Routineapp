'use client';
import { Icon3D } from '@/components/ui/Object3D';
import { Hero } from '@/components/ui/Hero';
import { useState } from 'react';
import { EstudosTabs } from '@/components/estudos/EstudosTabs';
import { GuideView } from '@/components/estudos/GuideView';
import { Dialog } from '@/components/ui/Dialog';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { contentForCourse } from '@/content';
import { TEMPLATES } from '@/content/guides/templates';
import { useAppData } from '@/lib/app-data';

const STEPS = [['ver', 'Ver', 'Assista à aula sem anotar.'], ['teclado', 'Praticar', 'Faça o exercício da aula.'], ['ferramentas', 'Miniprojeto', 'Crie algo pequeno com o que viu.'], ['repetir', 'Revisar', 'Responda aos cartões de memória.']];
const SHIFT = ['ml-0', 'ml-[18%]', 'ml-[36%]', 'ml-[18%]'];

/** A visual path per course: done, current and next lessons, each opening its guide. */
export default function TrilhaPage() {
  const d = useAppData();
  const courses = d.courses.filter((c) => c.st === 'ativo' || c.st === 'apoio').sort((a, b) => a.o - b.o);
  const [id, setId] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const c = courses.find((x) => x.id === id) ?? courses.find((x) => x.aulas.length) ?? courses[0];
  const content = contentForCourse(c);
  const cur = c?.aulas.findIndex((l) => !l.done) ?? -1;
  const done = c?.aulas.filter((l) => l.done).length ?? 0;
  return (
    <div className="grid gap-4">
      <EstudosTabs />
      <Hero art="livros" title="Trilha" sub={c?.name} />
      <ol aria-label="Como estudar cada tópico" className="grid grid-cols-4 gap-2">
        {STEPS.map(([i, t, s], n) => <li key={t} className="vidro p-2 text-center"><Icon3D name={i} className="mx-auto size-11" /><b className="block text-sm sm:text-base">{n + 1}. {t}</b><span className="hidden text-sm text-ink2 sm:block">{s}</span></li>)}
      </ol>
      <div role="group" aria-label="Curso" className="flex gap-2 overflow-x-auto pb-1">
        {courses.map((x) => <button key={x.id} type="button" aria-pressed={x === c} onClick={() => setId(x.id)} className={`min-h-11 shrink-0 rounded-full border px-4 font-semibold ${x === c ? 'border-pri-btn bg-pri-btn text-pri-on' : 'vidrinho'}`}>{x.name.split(' —')[0]}</button>)}
      </div>
      {c && c.aulas.length > 0 ? (
        <>
          <ProgressBar value={(done / c.aulas.length) * 100} tone="ok" label={`${done} de ${c.aulas.length} aulas`} />
          <ol aria-label={`Aulas de ${c.name}`} className="mx-auto grid w-full max-w-lg gap-3">
            {c.aulas.map((l, i) => (
              <li key={i} className={`w-[64%] ${SHIFT[i % 4]}`}>
                <button type="button" onClick={() => setOpen(i)} aria-current={i === cur ? 'step' : undefined} className="flex w-full items-center gap-3 text-left">
                  <span aria-hidden className={`grid size-16 flex-none place-content-center rounded-full border-4 text-xl font-bold ${l.done ? 'border-ok bg-ok-bg text-ok-tx' : i === cur ? 'border-pri bg-pri-btn text-pri-on shadow-[0_0_24px_rgb(var(--glow)/.7)]' : 'border-white/25 bg-black/35 text-ink2'}`}>{l.done ? '✓' : i + 1}</span>
                  <span className="leading-tight"><b className={i === cur ? 'text-pri-tx' : l.done ? 'text-ink3' : ''}>{l.t}</b>{i === cur && <span className="block text-sm text-ink2">Você está aqui</span>}</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      ) : <p className="vidro p-4 text-ink2">Este curso ainda não tem a lista de aulas. Cole os nomes em <b>Cursos</b> e a trilha aparece aqui.</p>}
      <Dialog open={open !== null} onClose={() => setOpen(null)} title={open !== null ? c.aulas[open]?.t ?? '' : ''}>
        {open !== null && c.aulas[open] && (
          <div className="grid gap-4">
            {(c.aulas[open].url ?? content?.lessons[open]?.url) && <a href={c.aulas[open].url ?? content?.lessons[open]?.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-fit items-center rounded-lg bg-pri-btn px-5 font-semibold text-pri-on">Abrir aula ↗</a>}
            <GuideView guide={content?.lessons[open]?.guide ?? TEMPLATES.lesson} />
            <button type="button" className="min-h-11 rounded-lg border border-ln font-semibold" onClick={() => { const n = structuredClone(c); n.aulas[open].done = !n.aulas[open].done; d.saveCourse(n); setOpen(null); }}>{c.aulas[open].done ? 'Marcar como não vista' : 'Marcar como vista'}</button>
          </div>
        )}
      </Dialog>
    </div>
  );
}
