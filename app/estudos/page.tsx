'use client';
import { useState } from 'react';
import { CardDialog } from '@/components/estudos/CardDialog';
import { EstudosTabs } from '@/components/estudos/EstudosTabs';
import { StudyCard } from '@/components/estudos/StudyCard';
import { StreakFire } from '@/components/StreakFire';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { contentForCourse, guideForTask } from '@/content';
import { DIAS } from '@/lib/date';
import { useToday } from '@/lib/use-today';

export default function EstudosPage() {
  const t = useToday();
  const [card, setCard] = useState<{ topic: string } | null>(null);
  const tasks = t.studyTasks;
  const day = t.week.days[t.dayIdx];
  const total = tasks.reduce((a, x) => a + x.m, 0);
  const done = tasks.filter((x) => x.done).reduce((a, x) => a + x.m, 0);
  const firstOpen = tasks.findIndex((x) => !x.done);

  const addMinutes = (j: number, m: number) => {
    const w = structuredClone(t.week);
    const task = w.days[t.dayIdx].tasks[j];
    task.minutes = (task.minutes ?? 0) + m;
    t.saveWeek(w);
    t.toast(`${m} min de foco registrados.`);
  };

  return (
    <div className="grid gap-4">
      <EstudosTabs />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pri-tx">Estudos · {DIAS[t.dayIdx]} · foco em {day.f}</p>
          <h1 className="text-[28px] font-bold md:text-[34px]">O que estudar hoje</h1>
          {t.week.focus && <p className="text-ink2">Foco da semana: {t.week.focus}</p>}
        </div>
        <StreakFire area="study" count={t.streaks.study.current} lit={t.streaks.study.todayDone} size="lg" />
      </header>
      <div className="grid gap-1">
        <p className="text-sm text-ink3">{done} de {total} min · termine todas para acender o fogo</p>
        <ProgressBar value={total ? (done / total) * 100 : 0} tone="ok" label="Progresso de hoje" />
      </div>

      {tasks.length ? (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {tasks.map((x, j) => {
            const course = t.courses.find((c) => c.id === x.c);
            return (
              <StudyCard
                key={`${t.weekId}-${j}`}
                task={x}
                guide={guideForTask(x, contentForCourse(course), x.view.lessonIndex)}
                open={j === firstOpen}
                onToggle={(on) => t.toggleStudy(j, on)}
                onMinutes={(m) => addMinutes(j, m)}
                onCreateCard={() => setCard({ topic: x.view.source || (course?.name.split(' —')[0] ?? '') })}
              />
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-ln bg-sf p-4 text-ink2">Dia livre. Descanse ou adicione uma tarefa na aba Semana.</p>
      )}
      <CardDialog open={!!card} onClose={() => setCard(null)} topic={card?.topic} />
    </div>
  );
}
