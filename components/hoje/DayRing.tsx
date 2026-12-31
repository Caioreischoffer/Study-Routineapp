import type { dayProgress } from '@/lib/habits';

/** Ring split by category: the filled part of each arc is what's done. */
export function DayRing({ p }: { p: ReturnType<typeof dayProgress> }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  const gap = 5;
  let at = 0;
  return (
    <div className="flex items-center gap-5 p-4">
      <svg viewBox="0 0 128 128" className="size-32 flex-none -rotate-90" role="img" aria-label={`${p.done} de ${p.total} tarefas feitas hoje`}>
        {p.by.map((c) => {
          const len = (c.total / p.total) * C;
          const start = at;
          at += len;
          const arc = Math.max(0, len - gap);
          return (
            <g key={c.id} fill="none" strokeWidth="13" stroke={c.color}>
              <circle cx="64" cy="64" r={R} opacity=".2" strokeDasharray={`${arc} ${C - arc}`} strokeDashoffset={-start} />
              {c.done > 0 && <circle cx="64" cy="64" r={R} strokeDasharray={`${(arc * c.done) / c.total} ${C}`} strokeDashoffset={-start} />}
            </g>
          );
        })}
        <text x="64" y="64" transform="rotate(90 64 64)" textAnchor="middle" dominantBaseline="central" fontSize="27" fontWeight="700" fill="var(--ink)">{p.pct}%</text>
      </svg>
      <ul className="grid flex-1 gap-1.5">
        {p.by.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-full" style={{ background: c.color }} />
            <span className="flex-1">{c.label}</span>
            <b className="tabular-nums">{c.done}/{c.total}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
