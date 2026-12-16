/**
 * Food table, values per 100 g of the food as eaten (cooked when it is cooked).
 * Source: TACO — Tabela Brasileira de Composição de Alimentos, NEPA-UNICAMP, 4ª ed. (2011).
 * When TACO has no entry the value comes from USDA FoodData Central (SR Legacy) and says so.
 * Hard rules for this plan: no fish or seafood, no tomato in any form.
 */

export type FoodId =
  | 'arroz' | 'arroz_integral' | 'feijao_carioca' | 'feijao_preto' | 'lentilha'
  | 'frango_peito' | 'frango_sobrecoxa' | 'patinho_moido' | 'musculo' | 'ovo'
  | 'aveia' | 'pao_frances' | 'pao_integral' | 'cuscuz' | 'macarrao'
  | 'batata' | 'batata_doce' | 'mandioca'
  | 'iogurte' | 'leite' | 'queijo_minas' | 'mucarela' | 'requeijao'
  | 'banana' | 'mamao' | 'maca' | 'laranja' | 'manga' | 'abacate'
  | 'brocolis' | 'cenoura' | 'abobrinha' | 'alface' | 'couve' | 'chuchu'
  | 'azeite' | 'pasta_amendoim' | 'mel';

export type Food = {
  id: FoodId;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  /** mg per 100 g */
  calcium: number;
  source: 'TACO' | 'USDA';
  /** Household measure (one unit, e.g. "concha média") and its weight in grams. */
  measure: { label: string; grams: number };
};

const f = (
  id: FoodId, name: string, [kcal, protein, carbs, fat, fiber, calcium]: [number, number, number, number, number, number],
  measure: [string, number], source: 'TACO' | 'USDA' = 'TACO',
): Food => ({ id, name, kcal, protein, carbs, fat, fiber, calcium, source, measure: { label: measure[0], grams: measure[1] } });

const LIST: Food[] = [
  // Cereais e grãos
  f('arroz', 'Arroz branco cozido', [128, 2.5, 28.1, 0.2, 1.6, 4], ['colher de servir cheia', 45]),
  f('arroz_integral', 'Arroz integral cozido', [124, 2.6, 25.8, 1.0, 2.7, 5], ['colher de servir cheia', 45]),
  f('feijao_carioca', 'Feijão carioca cozido', [76, 4.8, 13.6, 0.5, 8.5, 27], ['concha média', 140]),
  f('feijao_preto', 'Feijão preto cozido', [77, 4.5, 14.0, 0.5, 8.4, 29], ['concha média', 140]),
  f('lentilha', 'Lentilha cozida', [93, 6.3, 16.3, 0.5, 7.9, 16], ['concha média', 140]),
  f('aveia', 'Aveia em flocos', [394, 13.9, 66.6, 8.5, 9.1, 48], ['colher de sopa', 15]),
  f('pao_frances', 'Pão francês', [300, 8.0, 58.6, 3.1, 2.3, 16], ['unidade', 50]),
  f('pao_integral', 'Pão de forma integral', [253, 9.4, 49.9, 3.7, 6.9, 132], ['fatia', 25]),
  f('cuscuz', 'Cuscuz de milho cozido', [113, 2.2, 25.3, 0.7, 2.1, 2], ['fatia média', 100]),
  f('macarrao', 'Macarrão cozido', [158, 5.8, 30.9, 0.9, 1.8, 7], ['pegador', 110], 'USDA'),
  // Carnes e ovos
  f('frango_peito', 'Peito de frango grelhado', [159, 32.0, 0.0, 2.5, 0, 5], ['filé médio', 100]),
  f('frango_sobrecoxa', 'Sobrecoxa de frango assada sem pele', [233, 29.2, 0.0, 12.0, 0, 11], ['unidade', 90]),
  f('patinho_moido', 'Carne moída de patinho refogada', [219, 35.9, 0.0, 7.3, 0, 4], ['colher de servir', 60]),
  f('musculo', 'Músculo bovino cozido', [194, 31.2, 0.0, 6.7, 0, 4], ['pedaço médio', 100]),
  f('ovo', 'Ovo cozido', [146, 13.3, 0.6, 9.5, 0, 49], ['unidade', 50]),
  // Tubérculos
  f('batata', 'Batata inglesa cozida', [52, 1.2, 11.9, 0.0, 1.3, 4], ['unidade média', 140]),
  f('batata_doce', 'Batata-doce cozida', [77, 0.6, 18.4, 0.1, 2.2, 17], ['unidade média', 150]),
  f('mandioca', 'Mandioca (aipim) cozida', [125, 0.6, 30.1, 0.3, 1.6, 19], ['pedaço médio', 100]),
  // Laticínios
  f('iogurte', 'Iogurte natural', [51, 4.1, 1.9, 3.0, 0, 143], ['pote', 170]),
  f('leite', 'Leite integral', [61, 3.2, 4.8, 3.3, 0, 113], ['copo (200 ml)', 200], 'USDA'),
  f('queijo_minas', 'Queijo minas frescal', [264, 17.4, 3.2, 20.2, 0, 579], ['fatia média', 30]),
  f('mucarela', 'Queijo muçarela', [330, 22.6, 3.0, 25.2, 0, 875], ['fatia', 15]),
  f('requeijao', 'Requeijão cremoso', [257, 9.6, 2.4, 23.4, 0, 259], ['colher de sopa', 30]),
  // Frutas
  f('banana', 'Banana prata', [98, 1.3, 26.0, 0.1, 2.0, 8], ['unidade média', 70]),
  f('mamao', 'Mamão papaia', [40, 0.5, 10.4, 0.1, 1.0, 22], ['metade', 150]),
  f('maca', 'Maçã fuji com casca', [56, 0.3, 15.2, 0.0, 1.3, 2], ['unidade média', 130]),
  f('laranja', 'Laranja pera', [37, 1.0, 8.9, 0.1, 0.8, 22], ['unidade média', 140]),
  f('manga', 'Manga palmer', [72, 0.4, 19.4, 0.2, 1.6, 12], ['metade', 150]),
  f('abacate', 'Abacate', [96, 1.2, 6.0, 8.4, 6.3, 8], ['colher de sopa cheia', 22]),
  // Legumes e verduras
  f('brocolis', 'Brócolis cozido', [25, 2.1, 4.4, 0.5, 3.4, 51], ['xícara', 90]),
  f('cenoura', 'Cenoura cozida', [30, 0.8, 6.7, 0.2, 2.6, 26], ['xícara picada', 120]),
  f('abobrinha', 'Abobrinha cozida', [15, 1.1, 3.0, 0.2, 1.6, 17], ['xícara', 120]),
  f('alface', 'Alface crespa', [11, 1.3, 1.7, 0.2, 1.8, 38], ['prato raso', 40]),
  f('couve', 'Couve manteiga crua', [27, 2.9, 4.3, 0.5, 3.1, 131], ['xícara picada', 40]),
  f('chuchu', 'Chuchu cozido', [19, 0.4, 4.8, 0.0, 1.0, 11], ['xícara', 130]),
  // Gorduras e outros
  f('azeite', 'Azeite de oliva', [884, 0.0, 0.0, 100.0, 0, 0], ['colher de sopa', 8]),
  f('pasta_amendoim', 'Pasta de amendoim integral', [588, 25.1, 20.0, 50.4, 6.0, 43], ['colher de sopa', 15], 'USDA'),
  f('mel', 'Mel', [309, 0.0, 84.0, 0.0, 0, 10], ['colher de sopa', 20]),
];

export const FOODS: Record<FoodId, Food> = Object.fromEntries(LIST.map((x) => [x.id, x])) as Record<FoodId, Food>;
export const FOOD_LIST = LIST;
