import { FOODS, type FoodId } from './foods';
import { WEEK_PLAN } from './plan';

/**
 * How each food is bought. `factor` turns grams eaten into grams bought: raw weight for cooked food
 * (rice and beans swell, meat shrinks), peel and seeds for fruit. Prices are an ESTIMATIVA for a
 * Rio de Janeiro supermarket in late 2026, not quotes.
 */
/** `step`: sold by weight, rounded up to this many grams (price is per `grams`). */
type Pack = { factor: number; unit: string; grams: number; price: number; section: Section; step?: number };
export type Section = 'Hortifrúti' | 'Açougue e ovos' | 'Laticínios' | 'Mercearia' | 'Padaria';

const PACKS: Partial<Record<FoodId, Pack>> = {
  arroz: { factor: 0.4, unit: 'pacote 1 kg', grams: 1000, price: 6.5, section: 'Mercearia' },
  arroz_integral: { factor: 0.4, unit: 'pacote 1 kg', grams: 1000, price: 8.5, section: 'Mercearia' },
  feijao_carioca: { factor: 0.42, unit: 'pacote 1 kg', grams: 1000, price: 8.0, section: 'Mercearia' },
  feijao_preto: { factor: 0.42, unit: 'pacote 1 kg', grams: 1000, price: 9.0, section: 'Mercearia' },
  lentilha: { factor: 0.42, unit: 'pacote 500 g', grams: 500, price: 9.0, section: 'Mercearia' },
  aveia: { factor: 1, unit: 'pacote 500 g', grams: 500, price: 9.0, section: 'Mercearia' },
  cuscuz: { factor: 0.5, unit: 'flocão 500 g', grams: 500, price: 4.0, section: 'Mercearia' },
  macarrao: { factor: 0.4, unit: 'pacote 500 g', grams: 500, price: 5.5, section: 'Mercearia' },
  azeite: { factor: 1, unit: 'garrafa 500 ml', grams: 460, price: 38.0, section: 'Mercearia' },
  pasta_amendoim: { factor: 1, unit: 'pote 500 g', grams: 500, price: 18.0, section: 'Mercearia' },
  mel: { factor: 1, unit: 'pote 300 g', grams: 300, price: 18.0, section: 'Mercearia' },
  pao_frances: { factor: 1, unit: 'unidade (50 g)', grams: 50, price: 0.9, section: 'Padaria' },
  pao_integral: { factor: 1, unit: 'pacote 400 g', grams: 400, price: 10.0, section: 'Padaria' },
  frango_peito: { factor: 1.45, unit: 'kg', grams: 1000, price: 24.0, section: 'Açougue e ovos', step: 250 },
  frango_sobrecoxa: { factor: 1.8, unit: 'kg (com osso)', grams: 1000, price: 17.0, section: 'Açougue e ovos', step: 250 },
  patinho_moido: { factor: 1.5, unit: 'kg', grams: 1000, price: 48.0, section: 'Açougue e ovos', step: 250 },
  musculo: { factor: 1.45, unit: 'kg', grams: 1000, price: 38.0, section: 'Açougue e ovos', step: 250 },
  ovo: { factor: 1, unit: 'dúzia', grams: 600, price: 12.0, section: 'Açougue e ovos' },
  iogurte: { factor: 1, unit: 'pote 170 g', grams: 170, price: 3.5, section: 'Laticínios' },
  leite: { factor: 1, unit: 'caixa 1 L', grams: 1000, price: 5.5, section: 'Laticínios' },
  queijo_minas: { factor: 1, unit: 'peça 400 g', grams: 400, price: 18.0, section: 'Laticínios' },
  mucarela: { factor: 1, unit: 'fatiada 250 g', grams: 250, price: 12.0, section: 'Laticínios' },
  requeijao: { factor: 1, unit: 'copo 200 g', grams: 200, price: 8.5, section: 'Laticínios' },
  batata: { factor: 1.1, unit: 'kg', grams: 1000, price: 6.0, section: 'Hortifrúti', step: 250 },
  batata_doce: { factor: 1.1, unit: 'kg', grams: 1000, price: 6.0, section: 'Hortifrúti', step: 250 },
  mandioca: { factor: 1.25, unit: 'kg', grams: 1000, price: 7.0, section: 'Hortifrúti', step: 250 },
  banana: { factor: 1.5, unit: 'kg (≈ 10 un.)', grams: 1000, price: 7.0, section: 'Hortifrúti', step: 250 },
  mamao: { factor: 1.4, unit: 'kg', grams: 1000, price: 7.0, section: 'Hortifrúti', step: 250 },
  maca: { factor: 1.1, unit: 'kg', grams: 1000, price: 11.0, section: 'Hortifrúti', step: 250 },
  laranja: { factor: 1.6, unit: 'kg', grams: 1000, price: 5.0, section: 'Hortifrúti', step: 250 },
  manga: { factor: 1.5, unit: 'unidade (≈ 450 g)', grams: 450, price: 4.0, section: 'Hortifrúti' },
  abacate: { factor: 1.4, unit: 'unidade (≈ 600 g)', grams: 600, price: 6.0, section: 'Hortifrúti' },
  brocolis: { factor: 1.3, unit: 'maço (≈ 500 g)', grams: 500, price: 8.0, section: 'Hortifrúti' },
  cenoura: { factor: 1.1, unit: 'kg', grams: 1000, price: 5.5, section: 'Hortifrúti', step: 250 },
  abobrinha: { factor: 1.1, unit: 'kg', grams: 1000, price: 6.5, section: 'Hortifrúti', step: 250 },
  alface: { factor: 1.3, unit: 'pé (≈ 250 g)', grams: 250, price: 3.5, section: 'Hortifrúti' },
  couve: { factor: 1.2, unit: 'maço (≈ 200 g)', grams: 200, price: 4.0, section: 'Hortifrúti' },
  chuchu: { factor: 1.2, unit: 'kg', grams: 1000, price: 5.0, section: 'Hortifrúti', step: 250 },
};

export type ShoppingItem = {
  food: FoodId;
  name: string;
  section: Section;
  /** Grams eaten in the week (cooked weight where cooked). */
  eatGrams: number;
  /** Grams to buy (raw, with peel). */
  buyGrams: number;
  /** Packs, or kilograms when sold by weight. */
  units: number;
  unit: string;
  /** What to ask for, e.g. "2 × dúzia" or "1,25 kg". */
  qty: string;
  packGrams: number;
  /** R$, estimativa. */
  price: number;
};

const SECTION_ORDER: Section[] = ['Hortifrúti', 'Açougue e ovos', 'Laticínios', 'Padaria', 'Mercearia'];

export function buildShoppingList(): ShoppingItem[] {
  const eaten = new Map<FoodId, number>();
  for (const d of WEEK_PLAN) for (const items of Object.values(d.meals)) for (const { food, grams } of items) eaten.set(food, (eaten.get(food) ?? 0) + grams);
  return [...eaten].flatMap(([food, eatGrams]) => {
    const p = PACKS[food];
    if (!p) return [];
    const buyGrams = Math.round(eatGrams * p.factor);
    const units = p.step ? (Math.ceil(buyGrams / p.step) * p.step) / p.grams : Math.max(1, Math.ceil(buyGrams / p.grams));
    const qty = p.step ? `${units.toLocaleString('pt-BR')} ${p.unit}` : `${units} × ${p.unit}`;
    return [{ food, name: FOODS[food].name.replace(/ (cozid[oa]|grelhado|refogada|assada sem pele|crua)$/, ''), section: p.section, eatGrams, buyGrams, units, unit: p.unit, qty, packGrams: p.grams, price: Math.round(units * p.price * 100) / 100 }];
  }).sort((a, b) => SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) || a.name.localeCompare(b.name, 'pt-BR'));
}

export const SHOPPING = buildShoppingList();
export const SHOPPING_TOTAL = Math.round(SHOPPING.reduce((a, s) => a + s.price, 0) * 100) / 100;
export const SHOPPING_SECTIONS = SECTION_ORDER;

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
