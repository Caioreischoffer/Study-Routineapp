'use client';
import { CheckRow } from '@/components/ui/CheckRow';
import { FOODS } from '@/content/nutrition/foods';
import { mealOptions, type MealItem } from '@/content/nutrition/plan';
import type { MealKey } from '@/lib/schedule';
import { PlateArt } from './PlateArt';

const n1 = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
function household(i: MealItem): string {
  const m = FOODS[i.food].measure;
  const n = Math.round((i.grams / m.grams) * 2) / 2;
  return n >= 0.5 ? `${n1(n)} × ${m.label}` : '';
}

/** A meal with up to three interchangeable plates. */
export function MealCard({ day, mealKey, title, start, choice, onChoose, checked, onCheck }: {
  day: number; mealKey: MealKey; title: string; start?: string; choice: number; onChoose?: (from: number) => void; checked?: boolean; onCheck?: (on: boolean) => void;
}) {
  const opts = mealOptions(day, mealKey);
  const cur = opts.find((o) => o.from === choice) ?? opts[0];
  return (
    <div role="group" aria-label={title} className="border-t border-ln first:border-t-0">
      {onCheck ? <ul><CheckRow label={`${title} ${start}`} checked={!!checked} onChange={onCheck} meta={start} /></ul> : <h3 className="flex min-h-12 items-center px-4 pt-2 font-semibold">{title}</h3>}
      {!cur ? <p className="px-4 pb-3 text-sm text-ink3">Livre: escolha uma fruta ou iogurte.</p> : (
        <div className="grid gap-3 px-4 pb-4">
          {onChoose && opts.length > 1 && (
            <div role="group" aria-label={`Opções de ${title.toLowerCase()}`} className="grid grid-cols-3 gap-2">
              {opts.map((o, i) => (
                <button key={o.from} type="button" aria-pressed={o === cur} onClick={() => onChoose(o.from)} className={`rounded-lg border-2 p-1 text-sm font-semibold ${o === cur ? 'border-pri bg-pri-bg text-pri-tx' : 'border-ln'}`}>
                  <PlateArt items={o.items} />Opção {i + 1}
                </button>
              ))}
            </div>
          )}
          <div className="grid items-center gap-3 sm:grid-cols-[200px_1fr]">
            <div className="mx-auto w-52 sm:w-full"><PlateArt items={cur.items} /></div>
            <div>
              <ul className="grid gap-1">
                {cur.items.map((it) => (
                  <li key={it.food} className="flex justify-between gap-3"><span>{FOODS[it.food].name}</span><span className="text-right text-ink3">{it.grams} g{household(it) && <span className="block text-sm">{household(it)}</span>}</span></li>
                ))}
              </ul>
              <p className="mt-2 text-sm font-semibold text-pri-tx">{cur.totals.kcal} kcal · P {Math.round(cur.totals.protein)} g</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
