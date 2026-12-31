import { parseIso, shortDate } from '@/lib/date';
import type { Point } from '@/lib/lifts';

/** Heaviest set per session. One session shows a dot; the table below the line gives the numbers. */
export function LoadChart({ points, unit }: { points: Point[]; unit: string }) {
  const W = 320, H = 130, L = 34, B = 20, T = 14;
  const pts = points.slice(-12);
  const ks = pts.map((p) => p.kg);
  const lo = Math.min(...ks), hi = Math.max(...ks);
  const pad = Math.max(2, (hi - lo) * 0.2);
  const min = Math.max(0, lo - pad), max = hi + pad;
  const x = (i: number) => (pts.length === 1 ? (L + W) / 2 : L + 8 + (i * (W - L - 24)) / (pts.length - 1));
  const y = (k: number) => T + (1 - (k - min) / (max - min)) * (H - T - B);
  const last = pts[pts.length - 1];
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Carga por treino: de ${ks[0]} para ${last.kg} ${unit}`}>
        {[min, (min + max) / 2, max].map((k) => (
          <g key={k}><line x1={L} x2={W} y1={y(k)} y2={y(k)} stroke="var(--ln)" /><text x={L - 6} y={y(k)} textAnchor="end" dominantBaseline="central" fontSize="11" fill="var(--ink3)">{Math.round(k)}</text></g>
        ))}
        <polyline points={pts.map((p, i) => `${x(i)},${y(p.kg)}`).join(' ')} fill="none" stroke="var(--c-corpo)" strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map((p, i) => <circle key={p.date} cx={x(i)} cy={y(p.kg)} r="4" fill="var(--c-corpo)" stroke="var(--sf)" strokeWidth="2"><title>{`${shortDate(parseIso(p.date))}: ${p.kg} ${unit} × ${p.reps}`}</title></circle>)}
        <text x={x(0)} y={H - 4} textAnchor="middle" fontSize="11" fill="var(--ink3)">{shortDate(parseIso(pts[0].date))}</text>
        {pts.length > 1 && <text x={x(pts.length - 1)} y={H - 4} textAnchor="end" fontSize="11" fill="var(--ink3)">{shortDate(parseIso(last.date))}</text>}
      </svg>
      <figcaption className="text-sm text-ink2">Melhor série: {String(last.kg).replace('.', ',')} {unit}{unit === 'kg' && ` × ${last.reps}`}{pts.length > 1 && ` · ${last.kg - ks[0] >= 0 ? '+' : ''}${String(Math.round((last.kg - ks[0]) * 10) / 10).replace('.', ',')} ${unit} desde ${shortDate(parseIso(pts[0].date))}`}</figcaption>
    </figure>
  );
}
