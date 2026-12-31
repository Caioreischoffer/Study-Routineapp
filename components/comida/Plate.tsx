import { FOODS, type FoodId } from '@/content/nutrition/foods';
import type { MealItem } from '@/content/nutrition/plan';

const PIC: Record<FoodId, string> = {
  arroz: 'cooked-rice', arroz_integral: 'cooked-rice', feijao_carioca: 'beans', feijao_preto: 'beans', lentilha: 'beans', frango_peito: 'poultry-leg', frango_sobrecoxa: 'poultry-leg',
  patinho_moido: 'cut-of-meat', musculo: 'meat-on-bone', ovo: 'egg', aveia: 'sheaf-of-rice', pao_frances: 'baguette-bread', pao_integral: 'bread', cuscuz: 'ear-of-corn', macarrao: 'spaghetti',
  batata: 'potato', batata_doce: 'roasted-sweet-potato', mandioca: 'potato', iogurte: 'bowl-with-spoon', leite: 'glass-of-milk', queijo_minas: 'cheese-wedge', mucarela: 'cheese-wedge', requeijao: 'butter',
  banana: 'banana', mamao: 'melon', maca: 'red-apple', laranja: 'tangerine', manga: 'mango', abacate: 'avocado', brocolis: 'broccoli', cenoura: 'carrot', abobrinha: 'cucumber',
  alface: 'leafy-green', couve: 'leafy-green', chuchu: 'pear', azeite: 'olive', pasta_amendoim: 'peanuts', mel: 'honey-pot',
};

export function FoodPic({ food, className = '' }: { food: FoodId; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/comida/${PIC[food]}.webp`} alt="" width={160} height={160} loading="lazy" className={`object-contain ${className}`} />;
}

/** The meal at a glance: its main foods, big. */
export function Plate({ items }: { items: MealItem[] }) {
  const main = items.filter((i) => i.food !== 'azeite').slice(0, 4);
  return (
    <span role="img" aria-label={items.map((i) => FOODS[i.food].name).join(', ')} className="grid aspect-square w-full grid-cols-2 place-items-center gap-0.5 rounded-xl bg-sf2 p-2">
      {main.map((i, n) => <FoodPic key={i.food} food={i.food} className={main.length === 1 || (main.length === 3 && n === 0) ? 'col-span-2 h-full max-h-14 w-auto' : 'w-full'} />)}
    </span>
  );
}
