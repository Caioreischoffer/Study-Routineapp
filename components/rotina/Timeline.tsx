'use client';
import { useState } from 'react';
import type { Block } from '@/lib/schedule';

/** The day's blocks: current highlighted, past dimmed; compact shows now and the next two. */
export function Timeline({ blocks, current, next }: { blocks: Block[]; current: Block | null; next: Block | null }) {
  const [all, setAll] = useState(false);
  const ci = current ? blocks.indexOf(current) : -1;
  const ni = next ? blocks.indexOf(next) : blocks.length;
  const from = ci >= 0 ? ci : ni;
  const shown = all ? blocks : blocks.slice(from, from + 3);
  return (
    <div className="px-4 py-3">
      <ol aria-label="Linha do dia" className="grid gap-0.5">
        {shown.map((b) => {
          const i = blocks.indexOf(b);
          const state = b === current ? 'now' : i < from ? 'past' : '';
          return (
            <li
              key={b.key}
              aria-current={state === 'now' ? 'time' : undefined}
              className={`-mx-2 grid grid-cols-[52px_1fr] gap-2 rounded-md px-2 py-1.5 ${state === 'now' ? 'bg-pri-bg font-semibold text-pri-tx' : state === 'past' ? 'text-ink3' : ''}`}
            >
              <time className="tabular-nums text-ink3">{b.start}</time>
              <span>{b.title}</span>
            </li>
          );
        })}
        {!shown.length && <li className="text-ink2">Nada mais hoje. Boa noite.</li>}
      </ol>
      <button type="button" onClick={() => setAll(!all)} className="mt-2 min-h-11 font-semibold text-pri">
        {all ? 'Mostrar menos' : 'Ver dia inteiro'}
      </button>
    </div>
  );
}
