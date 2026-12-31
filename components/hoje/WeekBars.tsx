import { DIAS } from '@/lib/date';

/** % of each day's tasks done, Monday to Sunday. Future days stay empty. */
export function WeekBars({ days }: { days: { date: string; pct: number | null; today: boolean }[] }) {
  return (
    <ul className="grid h-40 grid-cols-7 gap-2 p-4" aria-label="Dias da semana, porcentagem feita">
      {days.map((d, i) => (
        <li key={d.date} className="grid h-full grid-rows-[auto_1fr_auto] justify-items-center gap-1" aria-label={`${DIAS[i]}: ${d.pct === null ? 'ainda não' : `${d.pct}%`}`}>
          <span aria-hidden className="h-5 text-sm font-semibold tabular-nums">{d.pct === null ? '' : `${d.pct}%`}</span>
          <span aria-hidden className="flex w-full max-w-9 items-end overflow-hidden rounded-md bg-ln"><span className="w-full bg-pri" style={{ height: `${d.pct ?? 0}%` }} /></span>
          <span aria-hidden className={`text-sm ${d.today ? 'font-bold text-pri-tx' : 'text-ink3'}`}>{DIAS[i].slice(0, 3)}</span>
        </li>
      ))}
    </ul>
  );
}
