'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon3D } from '@/components/ui/Object3D';
import { Checkbox } from '@/components/ui/Checkbox';
import { colorOf, counts, iconOf, isDone, isEssential, linkOf, tasksOf } from '@/lib/habits';
import type { Block } from '@/lib/schedule';
import type { DayRecord } from '@/lib/store/types';

/** The whole day as rows with time, icon and check. Finished hours fold away. */
export function DayList({ blocks, current, next, rec, study, onCheck }: {
  blocks: Block[]; current: Block | null; next: Block | null; rec: DayRecord; study: { done: boolean; m?: number }[]; onCheck?: (b: Block, on: boolean) => void;
}) {
  const [all, setAll] = useState(false);
  const from = current ? blocks.indexOf(current) : next ? blocks.indexOf(next) : 0;
  const shown = all ? blocks : blocks.slice(from);
  return (
    <div>
      {from > 0 && (
        <button type="button" onClick={() => setAll(!all)} className="min-h-12 w-full border-b border-ln px-4 text-left font-semibold text-pri">
          {all ? 'Esconder o que já passou' : 'Ver dia inteiro'}
        </button>
      )}
      <ol aria-label="Linha do dia">
        {shown.map((b) => {
          const done = isDone(b, rec, study);
          const items = tasksOf(b, study).filter(task => task.m !== 0);
          const now = b === current;
          const link = linkOf(b);
          const text = <><span className={`block font-semibold ${done ? 'text-ink3 line-through decoration-1' : ''}`}>{b.title}{isEssential(b) && <span aria-label="essencial"> ⭐</span>}</span>{b.kind === 'study' && items.length > 0 && <span className="text-sm text-ink3">{items.filter((x) => x.done).length} de {items.length} tarefas</span>}</>;
          return (
            <li key={b.key} aria-current={now ? 'time' : undefined} className={`flex min-h-14 items-center gap-3 border-t border-ln px-4 first:border-t-0 ${now ? 'bg-pri-bg' : ''}`}>
              <time className="w-12 flex-none text-ink3 tabular-nums">{b.start}</time>
              <span aria-hidden className="h-9 w-1 flex-none rounded" style={{ background: colorOf(b) }} />
              <Icon3D name={iconOf(b)} className="size-8" />
              {link ? <Link href={link} className="min-w-0 flex-1 py-2">{text}</Link> : <span className="min-w-0 flex-1 py-2">{text}</span>}
              {onCheck && b.kind !== 'study' && (counts(b) || b.key === 'snack_pm') && (
                <label className="-mr-2 grid size-11 cursor-pointer place-content-center"><Checkbox checked={done} onChange={(e) => onCheck(b, e.target.checked)} aria-label={`${b.title} ${b.start}`} /></label>
              )}
              {b.kind === 'study' && done && <span className="font-bold text-ok-tx">✓</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
