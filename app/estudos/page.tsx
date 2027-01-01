'use client';
import { Hero } from '@/components/ui/Hero';
import { useState } from 'react';
import { CardDialog } from '@/components/estudos/CardDialog';
import { EstudosTabs } from '@/components/estudos/EstudosTabs';
import { StudyCard } from '@/components/estudos/StudyCard';
import { StreakFire } from '@/components/StreakFire';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { contentForCourse, guideForTask } from '@/content';
import { dueCards } from '@/lib/srs';
import { tasksOf } from '@/lib/habits';
import { DIAS } from '@/lib/date';
import { useToday } from '@/lib/use-today';

export default function EstudosPage() {
  const t = useToday();
  const [card, setCard] = useState<{ topic: string } | null>(null);
  const tasks = t.studyTasks;
  const due = dueCards(t.cards, t.today).length;
  const empty = (task: typeof tasks[number]) => task.kind === 'review' && !due;
  const active = tasks.findIndex(x => !x.done && !empty(x));
  const blocks = t.schedule.filter(b => b.kind === 'study');
  const sessions = blocks.length && blocks.every(b => b.half)
    ? blocks.map(b => ({ block: b, items: tasksOf(b, tasks) }))
    : [{ block: blocks[0], items: tasks }];
  const day = t.week.days[t.dayIdx];
  const total = tasks.reduce((a, x) => a + x.m, 0);
  const done = tasks.filter((x) => x.done).reduce((a, x) => a + x.m, 0);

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
      <Hero art="livros" eyebrow={`${DIAS[t.dayIdx]}, foco em ${day.f}`} title="O que estudar hoje" sub={t.week.focus && `Foco da semana: ${t.week.focus}`}>
        <StreakFire area="study" count={t.streaks.study.current} lit={t.streaks.study.todayDone} size="lg" />
      </Hero>
      <div className="grid gap-1">
        <p className="text-sm text-ink3">{done} de {total} min, termine todas para acender o fogo</p>
        <ProgressBar value={total ? (done / total) * 100 : 0} tone="ok" label="Progresso de hoje" />
      </div>

      {tasks.length ? (
        <div className="study-layout" data-active={active >= 0} style={{ '--rows': tasks.length + sessions.length - 1 } as React.CSSProperties}>
          {sessions.flatMap(({ block, items }, i) => items.length ? [
            items.some(x => x !== tasks[active]) && <h2 key={'session-' + i} className="study-session">
              {block?.half ?? i + 1}ª sessão
              {block && <span>{block.start} – {block.end}</span>}
            </h2>,
            ...items.map(x => {
              const j = tasks.indexOf(x);
              const course = t.courses.find((c) => c.id === x.c);
              return (
                <StudyCard
                  key={`${t.weekId}-${j}`}
                  task={x}
                  featured={active === j}
                  empty={empty(x)}
                  session={block?.half ?? i + 1}
                  time={block && block.start + ' – ' + block.end}
                  guide={guideForTask(x, contentForCourse(course), x.view.lessonIndex)}
                  onToggle={(on) => t.toggleStudy(j, on)}
                  onMinutes={(m) => addMinutes(j, m)}
                  onCreateCard={() => setCard({ topic: x.view.source || (course?.name.split(' —')[0] ?? '') })}
                />
              );
            }),
          ] : [])}
        </div>
      ) : (
        <p className="vidro p-4 text-ink2">Dia livre. Descanse ou adicione uma tarefa na aba Semana.</p>
      )}
      <CardDialog open={!!card} onClose={() => setCard(null)} topic={card?.topic} />
    </div>
  );
}
