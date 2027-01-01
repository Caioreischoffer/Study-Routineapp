import { Icon3D } from '@/components/ui/Object3D';

const AREA = { study: 'estudos', training: 'treino', food: 'alimentação' } as const;
const ICON = { study: 'fogo', training: 'braco', food: 'salada' } as const;
const SHORT = { study: 'Estudos', training: 'Treino', food: 'Comida' } as const;

/** Streak counter. Unlit until today's tasks of the area are done. */
export function StreakFire({ area, count, lit, size = 'md', showLabel = false }: { area: keyof typeof AREA; count: number; lit: boolean; size?: 'md' | 'lg'; showLabel?: boolean }) {
  const label = `Sequência de ${AREA[area]}: ${count} ${count === 1 ? 'dia' : 'dias'}${lit ? ', hoje feito' : ', hoje ainda não'}`;
  return (
    <span
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold tabular-nums ${lit ? 'bg-wn-bg text-wn-tx' : 'bg-black/30 text-ink2'} ${size === 'lg' ? 'text-xl' : 'text-base'}`}
    >
      <span aria-hidden className={lit ? 'animate-[pulse_2s_ease-in-out_1]' : 'opacity-40 grayscale'}><Icon3D name={ICON[area]} className={size === 'lg' ? 'size-7' : 'size-5'} /></span>
      <span aria-hidden>{count}</span>
      {showLabel && <span aria-hidden className="text-sm font-semibold">{SHORT[area]}</span>}
    </span>
  );
}
