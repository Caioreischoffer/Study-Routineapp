'use client';
import { CheckRow } from '@/components/ui/CheckRow';
import { FOODS } from '@/content/nutrition/foods';
import { mealOptions, type MealItem } from '@/content/nutrition/plan';
import type { MealKey } from '@/lib/schedule';
import { FoodPic, Plate } from './Plate';

const n1 = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
function household(i: MealItem): string {
  const m = FOODS[i.food].measure;
  const n = Math.round((i.grams / m.grams) * 2) / 2;
  return n >= 0.5 ? `${n1(n)} ${m.label}` : '';
}

/** A meal: three pictures to choose from, then what to put on the plate. */
export function MealCard({ day, mealKey, title, start, choice, onChoose, checked, onCheck }: {
  day: number; mealKey: MealKey; title: string; start?: string; choice: number; onChoose: (from: number) => void; checked?: boolean; onCheck?: (on: boolean) => void;
}) {
  const opts = mealOptions(day, mealKey);
  const cur = opts.find((o) => o.from === choice) ?? opts[0];
  return (
    <section aria-label={title} role="group" className="rounded-2xl border border-ln bg-sf">
      {onCheck ? <ul><CheckRow label={`${title} ${start}`} checked={!!checked} onChange={onCheck} meta={start} /></ul> : <h3 className="flex min-h-14 items-center px-4 text-[17px] font-bold">{title}</h3>}
      {!cur ? <p className="px-4 pb-4 text-ink2">Uma fruta ou iogurte.</p> : (
        <div className="grid gap-3 px-3 pb-3">
          <div role="group" aria-label={`Opções de ${title.toLowerCase()}`} className="grid grid-cols-3 gap-2">
            {opts.map((o, i) => (
              <button key={o.from} type="button" aria-label={`Opção ${i + 1}: ${o.items.map((x) => FOODS[x.food].name).join(', ')}`} aria-pressed={o === cur} onClick={() => onChoose(o.from)} className={`rounded-2xl border-2 p-1 ${o === cur ? 'border-pri' : 'border-transparent opacity-60'}`}>
                <Plate items={o.items} />
              </button>
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
            {cur.items.map((it) => (
              <li key={it.food} className="flex min-w-0 items-center gap-2">
                <FoodPic food={it.food} className="size-9 flex-none" />
                <span className="min-w-0 leading-tight"><b className="block text-[15px]">{FOODS[it.food].name.replace(/ (cozid[oa]|grelhado|refogada|assada sem pele|crua|em flocos|integral|de milho)$/, '')}</b><span className="text-sm text-ink3">{it.grams} g{household(it) && ` · ${household(it)}`}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
