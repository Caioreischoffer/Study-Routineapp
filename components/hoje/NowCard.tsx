'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { toMinutes } from '@/lib/date';
import { colorOf, iconOf, isDone, linkOf } from '@/lib/habits';
import type { Block } from '@/lib/schedule';
import type { Today } from '@/lib/use-today';

const left = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);

/** The one thing to do now: what, until when, the detail that matters, and one button. */
export function NowCard({ t, detail, onDone }: { t: Today; detail: (b: Block) => string; onDone: (b: Block) => void }) {
  const b = t.current;
  const now = t.now.getHours() * 60 + t.now.getMinutes();
  if (!b) {
    return (
      <section aria-label="Agora" className="rounded-2xl border border-ln bg-sf p-5">
        <p className="font-semibold text-ink3">Agora</p>
        <h2 className="text-3xl font-bold">Tempo livre</h2>
        {t.next && <p className="mt-1 text-ink2">Em {left(toMinutes(t.next.start) - now)}: {t.next.title}, às {t.next.start}</p>}
      </section>
    );
  }
  const total = toMinutes(b.end) - toMinutes(b.start);
  const link = linkOf(b);
  const done = isDone(b, t.rec, t.studyTasks);
  const canCheck = b.kind !== 'study' && link !== undefined || b.kind === 'muay' || b.kind === 'project';
  return (
    <section aria-label="Agora" className="overflow-hidden rounded-2xl border border-ln bg-sf">
      <div className="h-2 bg-ln" role="progressbar" aria-label="Tempo desta tarefa" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((now - toMinutes(b.start)) / total) * 100)}>
        <div className="h-full" style={{ width: `${((now - toMinutes(b.start)) / total) * 100}%`, background: colorOf(b) }} />
      </div>
      <div className="grid gap-3 p-5">
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid size-16 flex-none place-content-center rounded-2xl text-4xl" style={{ background: `color-mix(in srgb, ${colorOf(b)} 16%, transparent)` }}>{iconOf(b)}</span>
          <div className="min-w-0">
            <p className="font-semibold text-ink3">Agora · faltam {left(toMinutes(b.end) - now)}</p>
            <h2 className="text-[30px] leading-tight font-bold">{b.title}</h2>
          </div>
        </div>
        {detail(b) && <p className="text-lg text-ink2">{detail(b)}</p>}
        <div className="flex flex-wrap gap-2">
          {link && !done && <Link href={link} className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-pri-btn px-5 text-lg font-semibold text-pri-on hover:bg-pri-btn-h">Começar</Link>}
          {canCheck && !done && <Button className="min-h-12 flex-1" onClick={() => onDone(b)}>Já fiz</Button>}
          {done && <p className="font-semibold text-ok-tx">✓ Feito</p>}
        </div>
        {t.next && <p className="border-t border-ln pt-3 text-ink2"><b>{t.next.start}</b> {iconOf(t.next)} {t.next.title}</p>}
      </div>
    </section>
  );
}
