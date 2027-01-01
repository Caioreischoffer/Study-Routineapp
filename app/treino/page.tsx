'use client';
import { Hero } from '@/components/ui/Hero';
import { Icon3D } from '@/components/ui/Object3D';
import { useState } from 'react';
import { StreakFire } from '@/components/StreakFire';
import { MobilityPlayer } from '@/components/treino/MobilityPlayer';
import { Workout2027 } from '@/components/treino/Workout2027';
import { CheckRow } from '@/components/ui/CheckRow';
import { Section } from '@/components/ui/Section';
import { ROUTINES, routineSeconds } from '@/content/mobility';
import { useAppData } from '@/lib/app-data';
import { isNewRoutine } from '@/lib/routine2027';
import { useToday } from '@/lib/use-today';

const LABEL = { am: ['sol', 'Manhã'], pm: ['lua', 'Noite'] } as const;

/** Today's workout first; stretching as two buttons below it. */
export default function TreinoPage() {
  const t = useToday();
  const { toast } = useAppData();
  const [guide, setGuide] = useState<'am' | 'pm' | null>(null);
  const muay = t.schedule.find((b) => b.kind === 'muay');
  const old = !isNewRoutine(t.today);
  return (
    <div className="grid gap-4">
      <Hero art="halter" eyebrow="Treino de hoje" title={t.training ? t.session?.title ?? 'Treino' : 'Descanso'}>
        <StreakFire area="training" count={t.streaks.training.current} lit={t.streaks.training.todayDone} size="lg" />
      </Hero>
      {old && t.training && <Section title="Hoje"><ul><CheckRow label={`Concluir treino: ${t.session?.title ?? 'treino'}`} checked={t.rec.training} onChange={(on) => t.updateDay({ training: on })} /></ul></Section>}
      <Workout2027 t={t} />
      {muay && <Section title={<span className="flex items-center gap-2"><Icon3D name="luva" />Muay Thai</span>}><ul><CheckRow label="Aula feita" checked={!!t.rec.done?.muay} onChange={(on) => t.updateDay({ done: { ...t.rec.done, muay: on } })} meta={muay.start} /></ul></Section>}
      <Section title="Alongamento">
        <div className="grid grid-cols-2 gap-3 p-4">
          {(['am', 'pm'] as const).map((k) => (
            <button key={k} type="button" aria-label={`Começar passo a passo: ${ROUTINES[k].title.toLowerCase()}${t.rec.mobility[k] ? ' (feita hoje)' : ''}`} onClick={() => setGuide(k)} className={`grid min-h-28 content-center justify-items-center rounded-xl border-2 ${t.rec.mobility[k] ? 'border-ok bg-ok-bg text-ok-tx' : 'border-ln'}`}>
              {t.rec.mobility[k] ? <span aria-hidden className="text-4xl leading-none">✓</span> : <Icon3D name={LABEL[k][0]} className="size-14" />}<b>{LABEL[k][1]}</b><span className="text-sm">{Math.round(routineSeconds(ROUTINES[k]) / 60)} min</span>
            </button>
          ))}
        </div>
      </Section>
      {guide && (
        <MobilityPlayer routine={ROUTINES[guide]} onExit={() => setGuide(null)} onDone={() => {
          t.updateDay({ mobility: { ...t.rec.mobility, [guide]: true } });
          setGuide(null);
          toast(`${ROUTINES[guide].title} concluída.`);
        }} />
      )}
    </div>
  );
}
