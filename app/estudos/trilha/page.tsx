'use client';
import { groupLessons, lessonParts } from '@/components/estudos/modules';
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
      <ol aria-label="Como estudar cada tópico" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map(([i, t, s], n) => <li key={t} className="vidro p-3 text-center"><Icon3D name={i} className="mx-auto size-11" /><b className="block text-sm sm:text-base">{n + 1}. {t}</b><span className="hidden text-sm text-ink2 sm:block">{s}</span></li>)}
      </ol>
      <div role="group" aria-label="Curso" className="flex gap-2 overflow-x-auto pb-1">
        {courses.map((x) => <button key={x.id} type="button" aria-pressed={x === c} onClick={() => setId(x.id)} className={`min-h-11 shrink-0 rounded-full border px-4 font-semibold ${x === c ? 'border-pri-btn bg-pri-btn text-pri-on' : 'vidrinho'}`}>{x.name.split(' —')[0]}</button>)}
      </div>
      {c && c.aulas.length > 0 ? (
        <>
          <ProgressBar value={(done / c.aulas.length) * 100} tone="ok" label={`${done} de ${c.aulas.length} aulas`} />
          <div className="mx-auto grid w-full max-w-3xl gap-3" key={c.id + ':' + cur}>
            {groupLessons(c.aulas).map(([name, indexes]) => (
              <details key={name} className="vidro" open={indexes.includes(cur)}>
                <summary className="cursor-pointer p-4 font-semibold wrap-anywhere">
                  {name} <span className="ml-2 text-sm font-normal text-ink2">{indexes.filter(i => c.aulas[i].done).length}/{indexes.length}</span>
                </summary>
                <ol aria-label={name}>
                  {indexes.map(i => (
                    <li key={i} className="border-t border-ln">
                      <button type="button" onClick={() => setOpen(i)} aria-current={i === cur ? 'step' : undefined}
                        className="flex w-full items-center gap-3 p-3 text-left aria-[current=step]:bg-pri-bg">
                        <span aria-hidden className={`grid size-10 flex-none place-items-center rounded-full border text-sm font-semibold ${c.aulas[i].done ? 'border-[#e5bd75] text-[#e5bd75]' : i === cur ? 'border-pri text-pri' : 'border-ln text-ink2'}`}>{c.aulas[i].done ? '✓' : i + 1}</span>
                        <span className="leading-tight wrap-anywhere">{lessonParts(c.aulas[i].t).title}{i === cur && <span className="mt-1 block text-sm text-pri">Você está aqui</span>}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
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
