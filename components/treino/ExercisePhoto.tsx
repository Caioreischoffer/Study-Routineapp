import type { Exercise } from '@/content/workouts';

/** Start and end position, alternating to show the movement. */
export function ExercisePhoto({ ex, still = false }: { ex: Exercise; still?: boolean }) {
  const src = (n: 0 | 1) => `/exercicios/${ex.img}-${n}.webp`;
  return (
    <span className="relative block aspect-[3/2] w-full overflow-hidden rounded-lg bg-sf2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src(0)} alt={`Execução: ${ex.name}`} loading="lazy" className="absolute inset-0 size-full object-cover" />
      {!still && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src(1)} alt="" loading="lazy" className="frame-b absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}
