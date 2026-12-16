import { describe, expect, it } from 'vitest';
import { FOODS, FOOD_LIST } from '@/content/nutrition/foods';
import { GUIDE, REFERENCES } from '@/content/nutrition/guide';
import { TARGETS, WEEK_PLAN, dayTotals } from '@/content/nutrition/plan';
import { SHOPPING, SHOPPING_TOTAL } from '@/content/nutrition/shopping';

const FORBIDDEN = /tomate|ketchup|peixe|atum|sardinha|salmão|camarão|tilápia|bacalhau|marisco|lula|polvo|frutos do mar/i;
const within = (v: number, target: number, pct: number) => Math.abs(v - target) <= target * pct;

describe('food table', () => {
  it('has a source and a household measure for every food', () => {
    for (const f of FOOD_LIST) {
      expect(['TACO', 'USDA']).toContain(f.source);
      expect(f.measure.grams).toBeGreaterThan(0);
      expect(f.kcal).toBeGreaterThan(0);
    }
  });

  it('contains no fish, seafood or tomato', () => {
    for (const f of FOOD_LIST) expect(`${f.id} ${f.name} ${f.measure.label}`).not.toMatch(FORBIDDEN);
  });
});

describe('weekly plan', () => {
  it('has 7 days, with a pre-workout snack only on training days', () => {
    expect(WEEK_PLAN).toHaveLength(7);
    WEEK_PLAN.forEach((d) => expect(!!d.meals.snack_pre).toBe(!!d.training));
    expect(WEEK_PLAN[6].training).toBeNull();
  });

  it.each(WEEK_PLAN.map((d, i) => [i, d] as const))('day %i hits the targets', (_i, day) => {
    const t = dayTotals(day);
    expect(within(t.kcal, TARGETS.kcal, 0.05)).toBe(true);
    expect(t.protein).toBeGreaterThanOrEqual(TARGETS.protein * 0.95);
    expect(t.protein).toBeLessThanOrEqual(TARGETS.protein * 1.1);
    expect(within(t.carbs, TARGETS.carbs, 0.05)).toBe(true);
    expect(within(t.fat, TARGETS.fat, 0.05)).toBe(true);
    expect(t.fiber).toBeGreaterThanOrEqual(TARGETS.fiberMin);
    expect(t.calcium).toBeGreaterThanOrEqual(TARGETS.calciumMin);
  });

  it('only uses foods from the table and none that are forbidden', () => {
    for (const d of WEEK_PLAN) {
      for (const items of Object.values(d.meals)) {
        for (const { food, grams } of items) {
          expect(FOODS[food]).toBeDefined();
          expect(grams).toBeGreaterThan(0);
          expect(`${food} ${FOODS[food].name}`).not.toMatch(FORBIDDEN);
        }
      }
    }
  });
});

describe('shopping list', () => {
  it('covers every food in the plan with a price', () => {
    const used = new Set(WEEK_PLAN.flatMap((d) => Object.values(d.meals).flat().map((x) => x.food)));
    const listed = new Set(SHOPPING.map((s) => s.food));
    for (const f of used) expect(listed.has(f)).toBe(true);
    for (const s of SHOPPING) {
      expect(s.units).toBeGreaterThan(0);
      expect(s.price).toBeGreaterThan(0);
      expect(s.name).not.toMatch(FORBIDDEN);
    }
  });

  it('buys at least what the week eats and totals the prices', () => {
    for (const s of SHOPPING) expect(s.units * s.packGrams).toBeGreaterThanOrEqual(s.buyGrams);
    const sum = SHOPPING.reduce((a, s) => a + s.price, 0);
    expect(SHOPPING_TOTAL).toBeCloseTo(sum, 2);
  });
});

describe('guide', () => {
  it('has the meal prep, hydration and monitoring notes and the references', () => {
    const titles = GUIDE.map((g) => g.title).join(' | ');
    expect(titles).toMatch(/Preparo/);
    expect(titles).toMatch(/Hidratação/);
    expect(titles).toMatch(/acompanhar/i);
    const refs = REFERENCES.map((r) => r.label).join(' ');
    for (const k of ['WHO', 'ISSN', 'ACSM', 'TACO']) expect(refs).toContain(k);
    expect(JSON.stringify(GUIDE)).not.toMatch(FORBIDDEN);
  });
});
