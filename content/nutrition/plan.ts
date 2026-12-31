import type { MealKey } from '@/lib/schedule';
import { FOODS, type FoodId } from './foods';

/** Daily targets. Only targets live in the repo, never personal measurements. */
export const TARGETS = { kcal: 2600, protein: 177, carbs: 287, fat: 86, fiberMin: 30, fiberMax: 38, calciumMin: 1000, calciumMax: 1500, fluidsL: [2.5, 3.5] as const };

export type MealItem = { food: FoodId; grams: number };
export type DayPlan = { training: string | null; meals: Partial<Record<MealKey, MealItem[]>> };
export type Totals = { kcal: number; protein: number; carbs: number; fat: number; fiber: number; calcium: number };

const i = (food: FoodId, grams: number): MealItem => ({ food, grams });

/** Monday = 0 … Sunday = 6, like weekdayIndex. Sunday has no pre-workout snack: its calories go to lunch and dinner. */
export const WEEK_PLAN: DayPlan[] = [
  // Segunda
  {
    training: 'Push',
    meals: {
      breakfast: [i('pao_frances', 100), i('ovo', 100), i('queijo_minas', 30), i('leite', 250), i('mamao', 150)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('banana', 70)],
      lunch: [i('arroz', 180), i('feijao_carioca', 140), i('frango_peito', 165), i('alface', 40), i('cenoura', 60), i('azeite', 10)],
      snack_pre: [i('pao_frances', 50), i('pasta_amendoim', 15)],
      dinner: [i('batata_doce', 200), i('patinho_moido', 140), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Terça
  {
    training: 'Pull + Muay Thai',
    meals: {
      breakfast: [i('aveia', 60), i('leite', 300), i('banana', 70), i('ovo', 100), i('pasta_amendoim', 15)],
      snack_am: [i('pao_integral', 50), i('queijo_minas', 30), i('maca', 130)],
      lunch: [i('arroz', 200), i('feijao_preto', 140), i('patinho_moido', 130), i('abobrinha', 120), i('couve', 40), i('azeite', 12)],
      snack_pre: [i('cuscuz', 100), i('ovo', 50)],
      dinner: [i('macarrao', 170), i('frango_peito', 140), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('iogurte', 170)],
    },
  },
  // Quarta
  {
    training: 'Pernas',
    meals: {
      breakfast: [i('pao_frances', 100), i('ovo', 100), i('mucarela', 30), i('leite', 250), i('laranja', 140)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('mamao', 150)],
      lunch: [i('arroz', 170), i('feijao_carioca', 140), i('frango_sobrecoxa', 170), i('chuchu', 130), i('alface', 40)],
      snack_pre: [i('banana', 100), i('pasta_amendoim', 15)],
      dinner: [i('mandioca', 150), i('musculo', 170), i('cenoura', 120), i('azeite', 3)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Quinta
  {
    training: 'Superior + Muay Thai',
    meals: {
      breakfast: [i('cuscuz', 150), i('ovo', 100), i('queijo_minas', 30), i('leite', 250), i('mamao', 150)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('banana', 70)],
      lunch: [i('arroz', 200), i('lentilha', 140), i('frango_peito', 150), i('brocolis', 90), i('azeite', 12)],
      snack_pre: [i('pao_frances', 50), i('pasta_amendoim', 15), i('banana', 70)],
      dinner: [i('batata', 300), i('patinho_moido', 140), i('abobrinha', 120), i('azeite', 8)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Sexta
  {
    training: 'Inferior',
    meals: {
      breakfast: [i('aveia', 60), i('leite', 300), i('banana', 100), i('ovo', 100), i('pasta_amendoim', 15)],
      snack_am: [i('pao_integral', 50), i('mucarela', 30), i('laranja', 140)],
      lunch: [i('arroz', 200), i('feijao_preto', 140), i('frango_peito', 150), i('cenoura', 60), i('alface', 40), i('azeite', 12)],
      snack_pre: [i('pao_frances', 50), i('banana', 70)],
      dinner: [i('arroz', 130), i('musculo', 170), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('iogurte', 170)],
    },
  },
  // Sábado
  {
    training: 'Dia livre',
    meals: {
      breakfast: [i('pao_frances', 100), i('ovo', 100), i('requeijao', 20), i('leite', 250), i('manga', 150)],
      snack_am: [i('iogurte', 170), i('aveia', 30)],
      lunch: [i('arroz', 200), i('feijao_carioca', 140), i('patinho_moido', 140), i('couve', 40), i('cenoura', 60), i('azeite', 12)],
      snack_pre: [i('maca', 130), i('pasta_amendoim', 15)],
      dinner: [i('macarrao', 160), i('frango_peito', 150), i('abobrinha', 120), i('azeite', 8)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Domingo — Descanso (sem lanche pré-treino)
  {
    training: null,
    meals: {
      breakfast: [i('pao_frances', 100), i('ovo', 100), i('queijo_minas', 30), i('leite', 250), i('mamao', 150)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('banana', 70)],
      lunch: [i('arroz', 220), i('feijao_preto', 140), i('frango_sobrecoxa', 170), i('alface', 40), i('cenoura', 60), i('azeite', 3)],
      dinner: [i('batata_doce', 220), i('patinho_moido', 160), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('leite', 200), i('banana', 70)],
    },
  },
];

const round1 = (n: number) => Math.round(n * 10) / 10;

export function itemTotals(items: MealItem[]): Totals {
  const t: Totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, calcium: 0 };
  for (const { food, grams } of items) {
    const f = FOODS[food];
    const k = grams / 100;
    t.kcal += f.kcal * k;
    t.protein += f.protein * k;
    t.carbs += f.carbs * k;
    t.fat += f.fat * k;
    t.fiber += f.fiber * k;
    t.calcium += f.calcium * k;
  }
  return { kcal: Math.round(t.kcal), protein: round1(t.protein), carbs: round1(t.carbs), fat: round1(t.fat), fiber: round1(t.fiber), calcium: Math.round(t.calcium) };
}

export function dayTotals(day: DayPlan): Totals {
  return itemTotals(Object.values(day.meals).flat());
}

/** Three versions of a meal: the day's own, then the two closest in energy and protein from the rest of the week. */
export function mealOptions(day: number, key: MealKey): { from: number; items: MealItem[]; totals: Totals }[] {
  const all = WEEK_PLAN.flatMap((d, from) => (d.meals[key] ? [{ from, items: d.meals[key]!, totals: itemTotals(d.meals[key]!) }] : []));
  const base = all.find((x) => x.from === day);
  if (!base) return [];
  const sig = (x: { items: MealItem[] }) => x.items.map((i) => i.food).sort().join();
  const gap = (x: { totals: Totals }) => Math.abs(x.totals.kcal - base.totals.kcal) + 4 * Math.abs(x.totals.protein - base.totals.protein);
  const seen = new Set([sig(base)]);
  const rest = all.filter((x) => x !== base).sort((a, b) => gap(a) - gap(b)).filter((x) => !seen.has(sig(x)) && seen.add(sig(x)));
  return [base, ...rest.slice(0, 2)];
}

/** What a meal is made of today, after the chosen option. */
export function chosenItems(day: number, key: MealKey, choice?: number): MealItem[] | undefined {
  return WEEK_PLAN[choice ?? day]?.meals[key] ?? WEEK_PLAN[day].meals[key];
}
