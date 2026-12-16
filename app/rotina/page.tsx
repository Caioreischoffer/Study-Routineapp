'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChangeDaySheet } from '@/components/rotina/ChangeDaySheet';
import { Timeline } from '@/components/rotina/Timeline';
import { StreakFire } from '@/components/StreakFire';
import { Button } from '@/components/ui/Button';
import { CheckRow } from '@/components/ui/CheckRow';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { DIAS, MESES } from '@/lib/date';
import { useToday } from '@/lib/use-today';

export default function RotinaPage() {
  const t = useToday();
  const [sheet, setSheet] = useState(false);
  const meals = t.schedule.filter((b) => b.kind === 'meal');
  const doneStudy = t.studyTasks.filter((x) => x.done).length;
  const changed = t.rec.variant !== 'default' || Object.keys(t.rec.edits).length > 0;

  return (
    <div className="grid gap-4">
      <header className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StreakFire area="study" count={t.streaks.study.current} lit={t.streaks.study.todayDone} showLabel />
          <StreakFire area="training" count={t.streaks.training.current} lit={t.streaks.training.todayDone} showLabel />
          <StreakFire area="food" count={t.streaks.food.current} lit={t.streaks.food.todayDone} showLabel />
        </div>
        <h1 className="text-[28px] leading-tight font-bold md:text-[34px]">
          {DIAS[t.dayIdx]}, {t.date.getDate()} de {MESES[t.date.getMonth()]}
        </h1>
        <p className="text-lg font-semibold text-pri-tx">
          {t.current ? `Agora: ${t.current.title}` : 'Fora da rotina'}
          {t.next && <span className="block text-base font-normal text-ink2">Depois: {t.next.start} · {t.next.title}</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setSheet(true)}>Mudar o dia</Button>
          {changed && <Button variant="ghost" onClick={() => t.updateDay({ variant: 'default', edits: {} })}>Voltar ao padrão</Button>}
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Section title="📚 Rotina de Estudos" aside={<span className="text-sm font-semibold text-ink3">{doneStudy}/{t.studyTasks.length}</span>}>
          <ul>
            {t.studyTasks.map((x, j) => (
              <CheckRow key={j} label={x.view.title} checked={x.done} onChange={(on) => t.toggleStudy(j, on)} meta={`${x.m} min${x.view.source ? ` · ${x.view.source}` : ''}`} />
            ))}
            {!t.studyTasks.length && <li className="px-4 py-3 text-ink2">Nada de estudo hoje.</li>}
          </ul>
          <Link href="/estudos" className="flex min-h-12 items-center border-t border-ln px-4 font-semibold text-pri">Abrir Estudos, com links e guias →</Link>
        </Section>

        <Section title="🏋️ Treino" aside={t.training ? <Pill tone="pr">{t.session?.title ?? 'Treino'}</Pill> : <Pill>Descanso</Pill>}>
          <ul>
            {t.training && (
              <CheckRow label={`Concluir treino: ${t.session?.title ?? 'treino'}`} checked={t.rec.training} onChange={(on) => t.updateDay({ training: on })} meta={t.schedule.find((b) => b.kind === 'training')?.start} />
            )}
            <CheckRow label="Mobilidade da manhã" checked={t.rec.mobility.am} onChange={(on) => t.updateDay({ mobility: { ...t.rec.mobility, am: on } })} meta="15 min" />
            <CheckRow label="Mobilidade da noite" checked={t.rec.mobility.pm} onChange={(on) => t.updateDay({ mobility: { ...t.rec.mobility, pm: on } })} meta="10 min" />
          </ul>
          <Link href="/treino" className="flex min-h-12 items-center border-t border-ln px-4 font-semibold text-pri">Abrir Treino →</Link>
        </Section>

        <Section title="🍽️ Refeições" aside={<span className="text-sm font-semibold text-ink3">{meals.filter((m) => t.rec.meals[m.mealKey!]).length}/{meals.length}</span>}>
          <ul>
            {meals.map((m) => (
              <CheckRow
                key={m.key}
                label={`${m.title} ${m.start}`}
                checked={!!t.rec.meals[m.mealKey!]}
                onChange={(on) => t.updateDay({ meals: { ...t.rec.meals, [m.mealKey!]: on } })}
                meta={m.start}
              />
            ))}
          </ul>
          <Link href="/alimentacao" className="flex min-h-12 items-center border-t border-ln px-4 font-semibold text-pri">Abrir Alimentação →</Link>
        </Section>
      </div>

      <Section title="Linha do dia">
        <Timeline blocks={t.schedule} current={t.current} next={t.next} />
      </Section>

      <ChangeDaySheet
        open={sheet}
        onClose={() => setSheet(false)}
        variant={t.rec.variant}
        edits={t.rec.edits}
        blocks={t.schedule}
        onChange={(p) => t.updateDay({ ...p, ...(p.variant ? { edits: {} } : {}) })}
      />
    </div>
  );
}
