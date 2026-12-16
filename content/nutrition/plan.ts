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
  // Segunda — Kickboxing
  {
    training: 'Kickboxing',
    meals: {
      breakfast: [i('pao_frances', 100), i('ovo', 100), i('queijo_minas', 30), i('leite', 250), i('mamao', 150)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('banana', 70)],
      lunch: [i('arroz', 180), i('feijao_carioca', 140), i('frango_peito', 165), i('alface', 40), i('cenoura', 60), i('azeite', 10)],
      snack_pre: [i('pao_frances', 50), i('pasta_amendoim', 15)],
      dinner: [i('batata_doce', 200), i('patinho_moido', 140), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Terça — Academia (corpo inteiro)
  {
    training: 'Academia',
    meals: {
      breakfast: [i('aveia', 60), i('leite', 300), i('banana', 70), i('ovo', 100), i('pasta_amendoim', 15)],
      snack_am: [i('pao_integral', 50), i('queijo_minas', 30), i('maca', 130)],
      lunch: [i('arroz', 200), i('feijao_preto', 140), i('patinho_moido', 130), i('abobrinha', 120), i('couve', 40), i('azeite', 12)],
      snack_pre: [i('cuscuz', 100), i('ovo', 50)],
      dinner: [i('macarrao', 170), i('frango_peito', 140), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('iogurte', 170)],
    },
  },
  // Quarta — Natação
  {
    training: 'Natação',
    meals: {
      breakfast: [i('pao_frances', 100), i('ovo', 100), i('mucarela', 30), i('leite', 250), i('laranja', 140)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('mamao', 150)],
      lunch: [i('arroz', 170), i('feijao_carioca', 140), i('frango_sobrecoxa', 170), i('chuchu', 130), i('alface', 40)],
      snack_pre: [i('banana', 100), i('pasta_amendoim', 15)],
      dinner: [i('mandioca', 150), i('musculo', 170), i('cenoura', 120), i('azeite', 3)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Quinta — Kickboxing
  {
    training: 'Kickboxing',
    meals: {
      breakfast: [i('cuscuz', 150), i('ovo', 100), i('queijo_minas', 30), i('leite', 250), i('mamao', 150)],
      snack_am: [i('iogurte', 170), i('aveia', 30), i('banana', 70)],
      lunch: [i('arroz', 200), i('lentilha', 140), i('frango_peito', 150), i('brocolis', 90), i('azeite', 12)],
      snack_pre: [i('pao_frances', 50), i('pasta_amendoim', 15), i('banana', 70)],
      dinner: [i('batata', 300), i('patinho_moido', 140), i('abobrinha', 120), i('azeite', 8)],
      snack_pm: [i('leite', 200)],
    },
  },
  // Sexta — Academia (corpo inteiro)
  {
    training: 'Academia',
    meals: {
      breakfast: [i('aveia', 60), i('leite', 300), i('banana', 100), i('ovo', 100), i('pasta_amendoim', 15)],
      snack_am: [i('pao_integral', 50), i('mucarela', 30), i('laranja', 140)],
      lunch: [i('arroz', 200), i('feijao_preto', 140), i('frango_peito', 150), i('cenoura', 60), i('alface', 40), i('azeite', 12)],
      snack_pre: [i('pao_frances', 50), i('banana', 70)],
      dinner: [i('arroz', 130), i('musculo', 170), i('brocolis', 90), i('azeite', 8)],
      snack_pm: [i('iogurte', 170)],
    },
  },
  // Sábado — Treino leve
  {
    training: 'Treino leve',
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
