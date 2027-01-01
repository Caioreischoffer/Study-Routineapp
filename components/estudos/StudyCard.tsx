'use client';
import { useId } from 'react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { lessonParts } from './modules';
import type { Guide } from '@/content';
import type { AssignedTask } from '@/lib/types';
import { FocusTimer } from './FocusTimer';
import { GuideView } from './GuideView';

/** One study task: link to the lesson, guide (what to do, pitfalls, example), focus timer, card creation. */
export function StudyCard({ task, guide, featured, empty, session, time, onToggle, onMinutes, onCreateCard }: {
  task: AssignedTask; guide: Guide; featured: boolean; empty: boolean; session: number; time?: string;
  onToggle: (on: boolean) => void; onMinutes: (m: number) => void; onCreateCard: () => void;
}) {
  const id = useId();
  const v = task.view;
  const { module, title } = task.q === 'aulas' ? lessonParts(v.title) : { module: '', title: v.title };
  const art = { lesson: 'livros', review: 'cartas', cards: 'cartas', practice: 'engrenagem', quiz: 'sino', project: 'trofeu', plan: 'calendario', other: 'livros' }[task.kind ?? 'other'];
  return (
    <article aria-labelledby={id} className="vidro study-task" data-featured={featured} data-done={task.done}>
      {featured && <p className="study-session">Agora · {session}ª sessão<span>{time}</span></p>}
      <div className="study-content">
        {featured && task.kind === 'lesson' ? (
          <div className="study-laptop" aria-hidden="true">
            <div><span>&lt;/&gt;</span><i /></div>
          </div>
        ) : <img src={`/3d/${art}.webp`} alt="" />}
        <div>
          {module && <p className="text-sm font-semibold text-pri">{module}</p>}
          <h3 id={id}>{empty ? 'Nada para revisar hoje' : task.kind === 'review' ? 'Revisar cartões' : title}</h3>
          <p className="mt-1 text-sm text-ink2">{[empty ? 'Revisar cartões' : v.source, v.progress && v.progress + ' feitas', task.minutes && task.minutes + ' min de foco'].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" role="checkbox" aria-checked={task.done} aria-label={`Feito: ${v.title}, ${task.m} min`} className="minutes" onClick={() => onToggle(!task.done)}>
          {task.done && <span>✓</span>}{task.m}<small>min</small>
        </button>
      </div>
      {(v.url || (task.kind === 'review' && !empty) || featured) && (
        <div className="flex flex-wrap gap-2 px-4 pb-4">
          {v.url && <a href={v.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center rounded-xl bg-pri-btn px-4 font-semibold text-pri-on">Abrir aula ↗</a>}
          {task.kind === 'review' && !empty && <Link href="/revisao" className="flex items-center text-pri">Abrir revisão →</Link>}
          {featured && <Button variant={v.url ? 'ghost' : 'primary'} onClick={() => onToggle(true)}>Concluir</Button>}
        </div>
      )}
      <details className="group border-t border-ln">
        <summary className="flex min-h-12 cursor-pointer list-none items-center px-4 font-semibold text-pri [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Guia e timer</span><span className="hidden group-open:inline">Esconder guia</span>
        </summary>
        <div className="grid gap-4 px-4 pb-4">
          <GuideView guide={guide} />
          <FocusTimer onComplete={onMinutes} />
          <div className="flex flex-wrap gap-2">
            {!featured && !task.done && <Button variant="primary" onClick={() => onToggle(true)}>Concluir</Button>}
            <Button onClick={onCreateCard}>Criar cartão</Button>
            <Button variant="ghost" onClick={() => onMinutes(25)}>Registrar 25 min</Button>
          </div>
        </div>
      </details>
    </article>
  );
}
