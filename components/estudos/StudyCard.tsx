'use client';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { lessonParts } from './modules';
import type { Guide } from '@/content';
import type { AssignedTask } from '@/lib/types';
import { FocusTimer } from './FocusTimer';
import { GuideView } from './GuideView';

/** One study task: link to the lesson, guide (what to do, pitfalls, example), focus timer, card creation. */
export function StudyCard({ task, guide, featured, empty, session, time, step, tasks, onToggle, onMinutes, onCreateCard }: {
  task: AssignedTask; guide: Guide; featured: boolean; empty: boolean; session: number; time?: string; step: number; tasks: AssignedTask[];
  onToggle: (on: boolean) => void; onMinutes: (m: number) => void; onCreateCard: () => void;
}) {
  const id = useId();
  const v = task.view;
  const { module, title } = task.q === 'aulas' ? lessonParts(v.title) : { module: '', title: v.title };
  const details = useRef<HTMLDetailsElement>(null);
  const [expanded, setExpanded] = useState(false);
  const practice = title === 'Refazer sem olhar o que a aula mostrou e mudar uma coisa';
  const cards = title === 'Criar 2–4 cartões do que aprendi';
  const label = empty ? 'Nada para revisar hoje' : task.kind === 'review' ? 'Revisar cartões'
    : practice ? 'Praticar sem olhar' : cards ? 'Criar 2 a 4 cartões' : title;
  const hint = practice ? 'Refaça a aula e mude uma coisa' : cards ? 'Do que você aprendeu hoje' : '';
  const art = { lesson: 'livros', review: 'cartas', cards: featured ? 'cartas' : 'e-nota', practice: featured ? 'engrenagem' : 'e-teclado', quiz: 'sino', project: 'trofeu', plan: 'calendario', other: 'livros' }[task.kind ?? 'other'];
  return (
    <article aria-labelledby={id} className="vidro study-task" data-featured={featured} data-done={task.done}>
      <div className="study-content">
        <div className="study-copy">
          {featured && <p className="study-now">Agora · {session}ª sessão</p>}
          {module && <p className="text-sm font-semibold text-pri">{module}</p>}
          <h3 id={id}>{label}</h3>
          <p className="study-meta">{[
            !empty && (featured || task.done) && task.m + ' min',
            featured && time && 'até ' + time,
            !featured && !task.done && hint,
            !empty && task.minutes && task.minutes + ' min de foco',
          ].filter(Boolean).join(' · ')}</p>
          {featured && <>
            <div className="study-steps" aria-hidden="true">
              {tasks.map((item, index) => <i key={index} data-status={item.done ? 'done' : index === step ? 'now' : 'pending'} />)}
            </div>
            <p className="text-sm text-ink2">Passo {step + 1} de {tasks.length}</p>
          </>}
        </div>
        {featured && task.kind === 'lesson' ? (
          <div className="study-laptop" aria-hidden="true">
            <div><span /><i /></div>
          </div>
        ) : <img src={`/3d/${art}.webp`} alt="" />}
        {featured ? (
          <div className="study-actions">
            {v.url ? <a href={v.url} target="_blank" rel="noopener noreferrer">Abrir aula ↗</a>
              : task.kind === 'review' ? <Link href="/revisao">Abrir revisão</Link>
              : <button type="button" onClick={() => {
                if (details.current) {
                  details.current.open = true;
                  details.current.scrollIntoView({ block: 'nearest' });
                }
              }}>Guia e timer</button>}
            <button type="button" onClick={() => onToggle(true)}>Concluir</button>
          </div>
        ) : empty ? (
          <span className="minutes" aria-label="Concluído"><span>✓</span></span>
        ) : <>
          <button type="button" className="study-expand" aria-expanded={expanded} aria-label={`Guia e timer: ${label}`}
            onClick={() => { if (details.current) details.current.open = !details.current.open; }} />
          <button type="button" role="checkbox" aria-checked={task.done} aria-label={`Feito: ${v.title}, ${task.m} min`} className="minutes" onClick={() => onToggle(!task.done)}>
            {task.done ? <span>✓</span> : <>{task.m}<small>min</small></>}
          </button>
        </>}
      </div>
      {!empty && <details ref={details} onToggle={event => setExpanded(event.currentTarget.open)} className="group">
        <summary className="cursor-pointer list-none font-semibold text-pri [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Ver o guia</span><span className="hidden group-open:inline">Esconder guia</span>
        </summary>
        <div className="grid gap-4 p-4">
          {v.source && <p className="text-sm text-ink2">{v.source}{v.progress && ' · ' + v.progress + ' feitas'}</p>}
          {!featured && v.url && <a className="text-pri" href={v.url} target="_blank" rel="noopener noreferrer">Abrir aula ↗</a>}
          {!featured && task.kind === 'review' && !empty && <Link href="/revisao" className="text-pri">Abrir revisão →</Link>}
          <GuideView guide={guide} />
          <FocusTimer onComplete={onMinutes} />
          <div className="flex flex-wrap gap-2">
            {!featured && !task.done && <Button variant="primary" onClick={() => onToggle(true)}>Concluir</Button>}
            <Button onClick={onCreateCard}>Criar cartão</Button>
            <Button variant="ghost" onClick={() => onMinutes(25)}>Registrar 25 min</Button>
          </div>
        </div>
      </details>}
    </article>
  );
}
