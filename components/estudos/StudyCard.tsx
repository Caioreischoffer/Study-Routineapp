'use client';
import { useId } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Pill } from '@/components/ui/Pill';
import type { Guide } from '@/content';
import type { AssignedTask } from '@/lib/types';
import { FocusTimer } from './FocusTimer';
import { GuideView } from './GuideView';

/** One study task: link to the lesson, guide (what to do, pitfalls, example), focus timer, card creation. */
export function StudyCard({ task, guide, open, onToggle, onMinutes, onCreateCard }: {
  task: AssignedTask; guide: Guide; open?: boolean;
  onToggle: (on: boolean) => void; onMinutes: (m: number) => void; onCreateCard: () => void;
}) {
  const id = useId();
  const v = task.view;
  return (
    <article aria-labelledby={id} className={`rounded-xl border bg-sf ${task.done ? 'border-ln opacity-80' : 'border-ln'}`}>
      <div className="flex items-start gap-3 p-4">
        <span className="pt-1"><Checkbox checked={task.done} onChange={(e) => onToggle(e.target.checked)} aria-label={`Feito: ${v.title}`} /></span>
        <div className="min-w-0 flex-1">
          <h2 id={id} className={`text-lg leading-snug font-bold ${task.done ? 'text-ink3 line-through decoration-1' : ''}`}>{v.title}</h2>
          <p className="text-sm text-ink3">
            {task.m} min{v.source && ` · ${v.source}`}{v.progress && ` · ${v.progress} feitas`}{task.minutes ? ` · ${task.minutes} min de foco` : ''}
          </p>
        </div>
        {task.done && <Pill tone="ok">Feito</Pill>}
      </div>
      <details open={open} className="group border-t border-ln">
        <summary className="flex min-h-12 cursor-pointer list-none items-center px-4 font-semibold text-pri [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Ver guia e link</span><span className="hidden group-open:inline">Esconder guia</span>
        </summary>
        <div className="grid gap-4 px-4 pb-4">
          {v.url && (
            <a href={v.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-pri-btn px-4 font-semibold text-white hover:bg-pri-btn-h">
              Abrir aula ↗
            </a>
          )}
          <GuideView guide={guide} />
          <FocusTimer onComplete={onMinutes} />
          <div className="flex flex-wrap gap-2">
            {!task.done && <Button variant="primary" onClick={() => onToggle(true)}>Concluir</Button>}
            <Button onClick={onCreateCard}>Criar cartão</Button>
            <Button variant="ghost" onClick={() => onMinutes(25)}>Registrar 25 min</Button>
          </div>
        </div>
      </details>
    </article>
  );
}
