import { FOODS, type FoodId } from '@/content/nutrition/foods';
import type { MealItem } from '@/content/nutrition/plan';

type Look = { c: string; c2?: string; t: 'grain' | 'beans' | 'slab' | 'leaf' | 'round' | 'cup' | 'bowl' | 'chunk' | 'none' };
const L: Record<FoodId, Look> = {
  arroz: { c: '#f6f1e4', c2: '#ddd3ba', t: 'grain' }, arroz_integral: { c: '#d9bd92', c2: '#b8935d', t: 'grain' }, macarrao: { c: '#f3d98b', c2: '#d9b04c', t: 'grain' }, cuscuz: { c: '#f5cf4e', c2: '#d9ab22', t: 'grain' }, aveia: { c: '#e6d2ab', c2: '#c3a673', t: 'bowl' },
  feijao_carioca: { c: '#a8693f', c2: '#7d4a29', t: 'beans' }, feijao_preto: { c: '#3a2a2c', c2: '#1f1517', t: 'beans' }, lentilha: { c: '#9a8a45', c2: '#6f632c', t: 'beans' },
  frango_peito: { c: '#e8b878', c2: '#b8803f', t: 'slab' }, frango_sobrecoxa: { c: '#c9823f', c2: '#8f5520', t: 'slab' }, patinho_moido: { c: '#8a5236', c2: '#5e3520', t: 'grain' }, musculo: { c: '#7d4330', c2: '#54291b', t: 'chunk' }, ovo: { c: '#ffffff', c2: '#f6b52e', t: 'round' },
  pao_frances: { c: '#dfa65a', c2: '#b57a30', t: 'slab' }, pao_integral: { c: '#b98352', c2: '#8d5d33', t: 'slab' },
  batata: { c: '#f2dc8c', c2: '#d8bb55', t: 'chunk' }, batata_doce: { c: '#e58b4a', c2: '#a94b6b', t: 'chunk' }, mandioca: { c: '#f7edcb', c2: '#dccb92', t: 'chunk' },
  iogurte: { c: '#fdfdfb', c2: '#dfe5ec', t: 'bowl' }, leite: { c: '#ffffff', t: 'cup' }, queijo_minas: { c: '#fffbe9', c2: '#e6dcb2', t: 'slab' }, mucarela: { c: '#ffe79a', c2: '#e3c25c', t: 'slab' }, requeijao: { c: '#fff6dc', c2: '#e7d7a4', t: 'round' },
  banana: { c: '#ffe066', c2: '#e0b41f', t: 'chunk' }, mamao: { c: '#ff9552', c2: '#e06a22', t: 'chunk' }, maca: { c: '#e2484d', c2: '#a8262b', t: 'round' }, laranja: { c: '#ffa53d', c2: '#e07d0b', t: 'round' }, manga: { c: '#ffbe3d', c2: '#e6951a', t: 'chunk' }, abacate: { c: '#c5d86d', c2: '#7f9a34', t: 'chunk' },
  brocolis: { c: '#4f9a45', c2: '#2f6d2a', t: 'leaf' }, cenoura: { c: '#ff8f33', c2: '#d9691a', t: 'chunk' }, abobrinha: { c: '#b9d58a', c2: '#6e9a3c', t: 'chunk' }, alface: { c: '#8ecb5b', c2: '#5e9c33', t: 'leaf' }, couve: { c: '#2f7d3f', c2: '#1d5529', t: 'leaf' }, chuchu: { c: '#cfe3a5', c2: '#9dbb67', t: 'chunk' },
  azeite: { c: '', t: 'none' }, pasta_amendoim: { c: '#b9803f', c2: '#8c5a24', t: 'round' }, mel: { c: '#f0ad2c', c2: '#c98410', t: 'round' },
};

/** Repeatable scatter, so the same meal always draws the same plate. */
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

function Portion({ food, x, y, r }: { food: FoodId; x: number; y: number; r: number }) {
  const k = L[food];
  const g = rnd(food.length * 97 + food.charCodeAt(0) * 13 + 7);
  const spot = () => { const a = g() * 6.283, d = Math.sqrt(g()) * r * 0.82; return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85] as const; };
  if (k.t === 'slab') return <g transform={`rotate(-14 ${x} ${y})`}><rect x={x - r} y={y - r * 0.62} width={r * 2} height={r * 1.24} rx={r * 0.5} fill={k.c} stroke={k.c2} strokeWidth="2" />{[-0.45, 0, 0.45].map((d) => <line key={d} x1={x + r * d - 5} x2={x + r * d + 5} y1={y + r * 0.35} y2={y - r * 0.35} stroke={k.c2} strokeWidth="3" strokeLinecap="round" opacity=".6" />)}</g>;
  if (k.t === 'round') return <g><circle cx={x} cy={y} r={r * 0.8} fill={k.c} stroke={food === 'ovo' ? '#ddd6c4' : k.c2} strokeWidth="2" />{food === 'ovo' && <circle cx={x} cy={y} r={r * 0.38} fill={k.c2} />}</g>;
  if (k.t === 'leaf') return <g>{Array.from({ length: 9 }, (_, i) => { const [a, b] = spot(); return <circle key={i} cx={a} cy={b} r={r * 0.36} fill={i % 2 ? k.c : k.c2} />; })}</g>;
  if (k.t === 'chunk') return <g>{Array.from({ length: 6 }, (_, i) => { const [a, b] = spot(); return <rect key={i} x={a - r * 0.28} y={b - r * 0.22} width={r * 0.56} height={r * 0.44} rx={r * 0.14} transform={`rotate(${g() * 90} ${a} ${b})`} fill={k.c} stroke={k.c2} strokeWidth="1.5" />; })}</g>;
  return <g><ellipse cx={x} cy={y} rx={r} ry={r * 0.85} fill={k.c} stroke={k.c2} strokeWidth="1.5" />{Array.from({ length: k.t === 'beans' ? 16 : 26 }, (_, i) => { const [a, b] = spot(); return <ellipse key={i} cx={a} cy={b} rx={k.t === 'beans' ? 4 : 3} ry={k.t === 'beans' ? 2.8 : 1.4} transform={`rotate(${g() * 180} ${a} ${b})`} fill={k.c2} opacity={k.t === 'beans' ? 1 : 0.55} />; })}</g>;
}

/** A drawing of the plate made from the meal's own foods: bigger portion, bigger shape. */
export function PlateArt({ items }: { items: MealItem[] }) {
  const cup = items.find((i) => L[i.food].t === 'cup');
  const on = items.filter((i) => !['cup', 'none'].includes(L[i.food].t)).sort((a, b) => b.grams - a.grams);
  const n = on.length;
  const cx = cup ? 88 : 110;
  return (
    <svg viewBox="0 0 220 170" className="w-full" role="img" aria-label={`Desenho do prato: ${items.map((i) => FOODS[i.food].name).join(', ')}`}>
      <circle cx={cx} cy="86" r="78" fill="#fff" stroke="#cfd6e2" strokeWidth="2" /><circle cx={cx} cy="86" r="62" fill="#f7f9fc" stroke="#e3e8f0" />
      {on.map((it, i) => {
        const a = (i / n) * 6.283 - 2.2;
        const d = n === 1 ? 0 : n === 2 ? 28 : 36;
        const r = Math.min(n > 4 ? 23 : 30, 14 + Math.sqrt(it.grams) * 1.25);
        return <Portion key={it.food} food={it.food} x={cx + Math.cos(a) * d} y={86 + Math.sin(a) * d} r={r} />;
      })}
      {cup && <g><path d="M176 52h36l-4 74a5 5 0 0 1-5 5h-18a5 5 0 0 1-5-5z" fill="#e9f1fb" stroke="#b9c7da" strokeWidth="2" /><path d="M178 68h32l-3 56a4 4 0 0 1-4 4h-18a4 4 0 0 1-4-4z" fill="#fff" /></g>}
    </svg>
  );
}
