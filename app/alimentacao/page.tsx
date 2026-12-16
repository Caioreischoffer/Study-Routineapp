'use client';
import { StreakFire } from '@/components/StreakFire';
import { CheckRow } from '@/components/ui/CheckRow';
import { Section } from '@/components/ui/Section';
import { DIAS } from '@/lib/date';
import { useToday } from '@/lib/use-today';

/** Phase 1: today's meal times with check-off. The 7-day plan, shopping list and guide come in phase 3. */
export default function AlimentacaoPage() {
  const t = useToday();
  const meals = t.schedule.filter((b) => b.kind === 'meal');
  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pri-tx">Alimentação · {DIAS[t.dayIdx]}</p>
          <h1 className="text-[28px] font-bold md:text-[34px]">Refeições de hoje</h1>
          <p className="text-ink2">Marque cada refeição. As 5 principais acendem o fogo.</p>
        </div>
        <StreakFire area="food" count={t.streaks.food.current} lit={t.streaks.food.todayDone} size="lg" />
      </header>
      <Section title="Hoje">
        <ul>
          {meals.map((m) => (
            <CheckRow key={m.key} label={`${m.title} ${m.start}`} checked={!!t.rec.meals[m.mealKey!]} onChange={(on) => t.updateDay({ meals: { ...t.rec.meals, [m.mealKey!]: on } })} meta={m.start} />
          ))}
        </ul>
      </Section>
      <p className="rounded-xl border border-dashed border-ln-in p-4 text-ink2">O cardápio da semana (quantidades, calorias e proteína), a lista de compras e o preparo chegam na fase 3, a partir do seu briefing de nutrição.</p>
    </div>
  );
}
