'use client';
import { useState } from 'react';
import { StreakFire } from '@/components/StreakFire';
import { MobilityPlayer } from '@/components/treino/MobilityPlayer';
import { Button } from '@/components/ui/Button';
import { CheckRow } from '@/components/ui/CheckRow';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { ROUTINES, routineSeconds } from '@/content/mobility';
import { SLEEP_RULES, TRAINING_WEEK } from '@/content/routine';
import { Workout2027 } from '@/components/treino/Workout2027';
import { isNewRoutine } from '@/lib/routine2027';
import { useAppData } from '@/lib/app-data';
import { DIAS } from '@/lib/date';
import { useToday } from '@/lib/use-today';

/** Today's session, mobility check-offs and the guided stretching walkthrough. */
export default function TreinoPage() {
  const t = useToday();
  const { toast } = useAppData();
  const [guide, setGuide] = useState<'am' | 'pm' | null>(null);
  const block = t.schedule.find((b) => b.kind === 'training');
  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pri-tx">Treino · {DIAS[t.dayIdx]}</p>
          <h1 className="text-[28px] font-bold md:text-[34px]">{t.training ? t.session?.title ?? 'Treino' : 'Descanso e mobilidade'}</h1>
          {block && <p className="text-ink2">Hoje às {block.start} · lanche pré-treino às {t.schedule.find((b) => b.key === 'snack_pre')?.start}</p>}
        </div>
        <StreakFire area="training" count={t.streaks.training.current} lit={t.streaks.training.todayDone} size="lg" />
      </header>
      <Section title={isNewRoutine(t.today) ? 'Alongamentos' : 'Hoje'}>
        <ul>
          {t.training && !isNewRoutine(t.today) && <CheckRow label={`Concluir treino: ${t.session?.title ?? 'treino'}`} checked={t.rec.training} onChange={(on) => t.updateDay({ training: on })} meta={t.session?.intensity} />}
          {(['am', 'pm'] as const).map((k) => {
            const r = ROUTINES[k];
            return (
              <CheckRow
                key={k}
                label={r.title}
                checked={t.rec.mobility[k]}
                onChange={(on) => t.updateDay({ mobility: { ...t.rec.mobility, [k]: on } })}
                meta={`${Math.round(routineSeconds(r) / 60)} min · ${r.steps.length} alongamentos guiados`}
                right={
                  <Button className="mr-4 shrink-0 px-3 text-sm" aria-label={`Começar passo a passo: ${r.title.toLowerCase()}`} onClick={() => setGuide(k)}>
                    ▶ Começar
                  </Button>
                }
              />
            );
          })}
        </ul>
      </Section>
      {!isNewRoutine(t.today) && <h2 className="mt-4 text-xl font-bold">A partir de 4 de janeiro</h2>}
      <Workout2027 t={t} />
      {t.schedule.some((b) => b.kind === 'muay') && (
        <Section title="🥊 Muay Thai">
          <ul><CheckRow label="Aula com o professor" checked={!!t.rec.done?.muay} onChange={(on) => t.updateDay({ done: { ...t.rec.done, muay: on } })} meta={t.schedule.find((b) => b.kind === 'muay')?.start} /></ul>
        </Section>
      )}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {!isNewRoutine(t.today) && <Section title="Semana de treinos">
          <ul>
            {TRAINING_WEEK.map((s, i) => (
              <li key={i} className={`flex items-center gap-3 border-t border-ln px-4 py-3 first:border-t-0 ${i === t.dayIdx ? 'bg-pri-bg' : ''}`}>
                <b className="w-20">{DIAS[i]}</b><span className="flex-1">{s.title}</span>{i === t.dayIdx ? <Pill tone="pr">Hoje</Pill> : s.intensity && <span className="text-sm text-ink3">{s.intensity}</span>}
              </li>
            ))}
          </ul>
        </Section>}
        <Section title="Regras do sono">
          <ul className="grid list-disc gap-1 p-4 pl-9">{SLEEP_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
        </Section>
      </div>
      {guide && (
        <MobilityPlayer
          routine={ROUTINES[guide]}
          onExit={() => setGuide(null)}
          onDone={() => {
            t.updateDay({ mobility: { ...t.rec.mobility, [guide]: true } });
            setGuide(null);
            toast(`${ROUTINES[guide].title} concluída.`);
          }}
        />
      )}
    </div>
  );
}
