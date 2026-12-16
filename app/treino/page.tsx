'use client';
import { StreakFire } from '@/components/StreakFire';
import { CheckRow } from '@/components/ui/CheckRow';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { SLEEP_RULES, TRAINING_WEEK } from '@/content/routine';
import { DIAS } from '@/lib/date';
import { useToday } from '@/lib/use-today';

/** Phase 1: today's session and mobility check-offs. The guided stretching walkthrough comes in phase 2. */
export default function TreinoPage() {
  const t = useToday();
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
      <Section title="Hoje">
        <ul>
          {t.training && <CheckRow label={`Concluir treino: ${t.session?.title ?? 'treino'}`} checked={t.rec.training} onChange={(on) => t.updateDay({ training: on })} meta={t.session?.intensity} />}
          <CheckRow label="Mobilidade da manhã" checked={t.rec.mobility.am} onChange={(on) => t.updateDay({ mobility: { ...t.rec.mobility, am: on } })} meta="15 min · passo a passo guiado chega na próxima fase" />
          <CheckRow label="Mobilidade da noite" checked={t.rec.mobility.pm} onChange={(on) => t.updateDay({ mobility: { ...t.rec.mobility, pm: on } })} meta="10 min" />
        </ul>
      </Section>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Section title="Semana de treinos">
          <ul>
            {TRAINING_WEEK.map((s, i) => (
              <li key={i} className={`flex items-center gap-3 border-t border-ln px-4 py-3 first:border-t-0 ${i === t.dayIdx ? 'bg-pri-bg' : ''}`}>
                <b className="w-20">{DIAS[i]}</b><span className="flex-1">{s.title}</span>{i === t.dayIdx ? <Pill tone="pr">Hoje</Pill> : s.intensity && <span className="text-sm text-ink3">{s.intensity}</span>}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Regras do sono">
          <ul className="grid list-disc gap-1 p-4 pl-9">{SLEEP_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
        </Section>
      </div>
    </div>
  );
}
