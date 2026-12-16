'use client';
import { useEffect, useState } from 'react';
import { StreakFire } from '@/components/StreakFire';
import { Button } from '@/components/ui/Button';
import { CheckRow } from '@/components/ui/CheckRow';
import { Pill } from '@/components/ui/Pill';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Section } from '@/components/ui/Section';
import { FOODS } from '@/content/nutrition/foods';
import { GUIDE, REFERENCES } from '@/content/nutrition/guide';
import { TARGETS, WEEK_PLAN, dayTotals, itemTotals, type MealItem } from '@/content/nutrition/plan';
import { SHOPPING, SHOPPING_SECTIONS, SHOPPING_TOTAL, brl } from '@/content/nutrition/shopping';
import { DIAS } from '@/lib/date';
import { DEFAULT_DAY, MEAL_KEYS, type MealKey } from '@/lib/schedule';
import { useToday } from '@/lib/use-today';

const SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const SHOP_KEY = 'plano.alimentacao.compras';
const MEAL_TITLE = Object.fromEntries(DEFAULT_DAY.filter((b) => b.mealKey).map((b) => [b.mealKey, b.title])) as Record<MealKey, string>;
const num = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

function household(item: MealItem): string {
  const m = FOODS[item.food].measure;
  const n = Math.round((item.grams / m.grams) * 2) / 2;
  return n >= 0.5 ? `≈ ${num(n)} × ${m.label}` : '';
}

function FoodList({ items }: { items: MealItem[] }) {
  const t = itemTotals(items);
  return (
    <div className="px-4 pb-3 pl-[52px]">
      <ul className="grid gap-0.5 text-[15px]">
        {items.map((it) => (
          <li key={it.food} className="flex flex-wrap gap-x-2">
            <span>{FOODS[it.food].name}</span>
            <span className="text-ink3">{it.grams} g {household(it) && `· ${household(it)}`}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-sm font-semibold text-pri-tx">{t.kcal} kcal · P {Math.round(t.protein)} g</p>
    </div>
  );
}

function Macro({ label, value, target, unit }: { label: string; value: number; target: number; unit: string }) {
  return (
    <div className="grid gap-1">
      <div className="flex justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-ink2">{num(Math.round(value))} de {target} {unit}</span>
      </div>
      <ProgressBar label={label} value={(value / target) * 100} tone={Math.abs(value / target - 1) <= 0.05 ? 'ok' : 'pri'} />
    </div>
  );
}

function useShoppingChecks() {
  const [checked, setChecked] = useState<string[]>([]);
  useEffect(() => {
    try {
      setChecked(JSON.parse(localStorage.getItem(SHOP_KEY) ?? '[]'));
    } catch {
      setChecked([]);
    }
  }, []);
  const save = (next: string[]) => {
    setChecked(next);
    try {
      localStorage.setItem(SHOP_KEY, JSON.stringify(next));
    } catch {
      /* storage full or blocked: keep the state in memory */
    }
  };
  return {
    checked,
    toggle: (id: string, on: boolean) => save(on ? [...new Set([...checked, id])] : checked.filter((x) => x !== id)),
    clear: () => save([]),
  };
}

const details = 'group rounded-xl border border-ln bg-sf';
const summaryCls = 'flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 text-[17px] font-bold [&::-webkit-details-marker]:hidden';
const chevron = <span aria-hidden className="ml-auto text-ink3 transition-transform group-open:rotate-180">▾</span>;

export default function AlimentacaoPage() {
  const t = useToday();
  const [day, setDay] = useState(t.dayIdx);
  const plan = WEEK_PLAN[day];
  const totals = dayTotals(plan);
  const isToday = day === t.dayIdx;
  const shop = useShoppingChecks();

  // Today follows the live schedule (times, day variant); other days follow the plan.
  const meals: { key: MealKey; title: string; start?: string }[] = isToday
    ? t.schedule.filter((b) => b.kind === 'meal' && b.mealKey).map((b) => ({ key: b.mealKey!, title: b.title, start: b.start }))
    : MEAL_KEYS.filter((k) => plan.meals[k]).map((k) => ({ key: k, title: MEAL_TITLE[k] }));

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pri-tx">Alimentação · {DIAS[t.dayIdx]}</p>
          <h1 className="text-[28px] font-bold md:text-[34px]">Cardápio da semana</h1>
          <p className="text-ink2">Marque cada refeição de hoje. As 5 principais acendem o fogo.</p>
        </div>
        <StreakFire area="food" count={t.streaks.food.current} lit={t.streaks.food.todayDone} size="lg" />
      </header>

      <nav aria-label="Dia da semana" className="grid grid-cols-7 gap-1">
        {SHORT.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={i === day}
            onClick={() => setDay(i)}
            className={`min-h-11 rounded-lg border text-sm font-semibold ${i === day ? 'border-pri-btn bg-pri-btn text-white' : 'border-ln bg-sf text-ink2 hover:bg-sf2'} ${i === t.dayIdx && i !== day ? 'underline underline-offset-4' : ''}`}
          >
            {s}
          </button>
        ))}
      </nav>

      <Section title="Resumo do dia" aside={<Pill tone={plan.training ? 'pr' : 'nu'}>{plan.training ?? 'Descanso'}</Pill>}>
        <div className="grid gap-3 p-4">
          <Macro label="Calorias" value={totals.kcal} target={TARGETS.kcal} unit="kcal" />
          <Macro label="Proteína" value={totals.protein} target={TARGETS.protein} unit="g" />
          <Macro label="Carboidratos" value={totals.carbs} target={TARGETS.carbs} unit="g" />
          <Macro label="Gorduras" value={totals.fat} target={TARGETS.fat} unit="g" />
          <p className="text-sm text-ink2">
            Fibra {num(totals.fiber)} g · Cálcio {totals.calcium} mg · Água {num(TARGETS.fluidsL[0])} a {num(TARGETS.fluidsL[1])} L
          </p>
        </div>
      </Section>

      <Section title={`Refeições de ${DIAS[day].toLowerCase()}`}>
        <div>
          {meals.map((m) => {
            const items = plan.meals[m.key];
            return (
              <div key={m.key} role="group" aria-label={m.title} className="border-t border-ln first:border-t-0">
                {isToday ? (
                  <ul>
                    <CheckRow
                      label={`${m.title} ${m.start}`}
                      checked={!!t.rec.meals[m.key]}
                      onChange={(on) => t.updateDay({ meals: { ...t.rec.meals, [m.key]: on } })}
                      meta={m.start}
                    />
                  </ul>
                ) : (
                  <h3 className="flex min-h-12 items-center px-4 pt-2 font-semibold">{m.title}</h3>
                )}
                {items ? <FoodList items={items} /> : <p className="px-4 pb-3 pl-[52px] text-sm text-ink3">Livre: escolha uma fruta ou iogurte.</p>}
              </div>
            );
          })}
        </div>
      </Section>

      <details className={details}>
        <summary className={summaryCls}>
          Lista de compras <span className="text-base font-semibold text-pri-tx">{brl(SHOPPING_TOTAL)}</span>
          {chevron}
        </summary>
        <div className="border-t border-ln">
          <p className="px-4 pt-3 text-sm text-ink2">Para a semana inteira. Preços são uma estimativa (supermercado no Rio, fim de 2026). Arroz, feijão, azeite e pasta de amendoim rendem mais de uma semana.</p>
          {SHOPPING_SECTIONS.map((sec) => {
            const items = SHOPPING.filter((s) => s.section === sec);
            if (!items.length) return null;
            return (
              <div key={sec}>
                <h3 className="px-4 pt-3 text-sm font-semibold text-ink2">{sec}</h3>
                <ul>
                  {items.map((s) => (
                    <CheckRow
                      key={s.food}
                      label={s.name}
                      checked={shop.checked.includes(s.food)}
                      onChange={(on) => shop.toggle(s.food, on)}
                      meta={s.qty}
                      right={<span className="text-sm text-ink2">{brl(s.price)}</span>}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
          <div className="flex items-center justify-between gap-3 border-t border-ln p-4">
            <span className="font-semibold">Total (estimativa): {brl(SHOPPING_TOTAL)}</span>
            <Button variant="ghost" onClick={shop.clear}>Limpar</Button>
          </div>
        </div>
      </details>

      <details className={details}>
        <summary className={summaryCls}>Preparo e dicas{chevron}</summary>
        <div className="grid gap-4 border-t border-ln p-4">
          {GUIDE.map((g) => (
            <div key={g.title}>
              <h3 className="font-semibold">{g.title}</h3>
              <ul className="mt-1 grid list-disc gap-1 pl-5 text-ink2">
                {g.items.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="font-semibold">Referências</h3>
            <ul className="mt-1 grid gap-1 text-sm">
              {REFERENCES.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="text-pri-tx underline underline-offset-2">{r.label}</a>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-ink3">Valores nutricionais: TACO (NEPA-UNICAMP); USDA quando a TACO não tem o alimento. Plano informativo: para ajustes individuais, procure um nutricionista.</p>
          </div>
        </div>
      </details>
    </div>
  );
}
