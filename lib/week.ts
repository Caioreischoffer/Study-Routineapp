import type { AssignedWeek, Course, Day, Task, TaskKind, Week } from './types';

const T = (t: string, m: number, kind: TaskKind): Task => ({ t, m, done: false, kind });
const C = (t: string, m: number, kind: TaskKind, c: string, q: 'aulas' | 'prat', p: string): Task => ({ t, m, done: false, kind, c, q, p });

/** The suggested week (same as v2), Monday first. */
export function templateWeek(id: string, uni: boolean): Week {
  const rev = T('Revisar cartões vencidos', 15, 'review');
  const cards = T('Criar 2–4 cartões do que aprendi', 15, 'cards');
  const py = uni
    ? [T('Faculdade: aula + atividade da Uniasselvi', 90, 'lesson'), T('Exercícios da faculdade ou do CS50P', 50, 'practice')]
    : [C('CS50P: 1 aula com anotações', 90, 'lesson', 'cs50p', 'aulas', 'CS50P'), C('CS50P: problem set da aula', 50, 'practice', 'cs50p', 'prat', 'CS50P')];
  const ia = [
    C('IA: 1 seção do AWS AI Practitioner (Udemy), com anotações', 90, 'lesson', 'aws-aip', 'aulas', 'AWS AI Practitioner'),
    T('Simulado ou perguntas de revisão da seção', 50, 'quiz'),
  ];
  const days: { f: string; tasks: Task[] }[] = [
    { f: uni ? 'Faculdade' : 'Python', tasks: [rev, ...py, cards] },
    { f: 'IA', tasks: [rev, ...ia, cards] },
    { f: uni ? 'Faculdade' : 'Python', tasks: [rev, ...py, cards] },
    { f: 'IA', tasks: [rev, ...ia, cards] },
    { f: 'Revisão', tasks: [rev, T('/lesson no conceito mais difícil da semana', 60, 'lesson'), T('/quiz sobre o que estudou na semana', 30, 'quiz'), T('Refazer 1 exercício que errei', 45, 'practice'), T('Commit e README no GitHub', 30, 'project')] },
    { f: 'Construir', tasks: [rev, T('Projeto de portfólio: site animado ou app com IA', 120, 'project'), C('Rei dos Sites: 1 aula de HTML/CSS/JS', 45, 'lesson', 'rds-web', 'aulas', 'Rei dos Sites')] },
    { f: 'Planejar e descansar', tasks: [T('Planejamento de domingo', 30, 'plan'), C('Soft skills (Microlins): 1 aula', 30, 'lesson', 'ms-prof', 'aulas', 'Microlins')] },
  ];
  return { id, planned: false, days: days.map((d): Day => ({ f: d.f, tasks: d.tasks.map((x) => ({ ...x })), life: {} })) };
}

export const SEED_COURSES: Course[] = [
  { id: 'cs50p', name: 'CS50P — Introdução a Python', plat: 'Harvard (edX)', st: 'ativo', o: 1, aulas: [], prat: [] },
  { id: 'aws-aip', name: 'AWS AI Practitioner', plat: 'Udemy', st: 'ativo', o: 2, aulas: [], prat: [] },
  { id: 'rds-web', name: 'Rei dos Sites — HTML, CSS e JS', plat: 'Rei dos Sites', st: 'apoio', o: 3, aulas: [], prat: [] },
  { id: 'ms-prof', name: 'Soft skills — Microlins', plat: 'Microlins', st: 'apoio', o: 4, aulas: [], prat: [] },
];

export type LessonLookup = (courseId: string, index: number, list: 'aulas' | 'prat') => { title?: string; url?: string } | undefined;

/**
 * Gives each course-linked task its lesson: done tasks keep the lesson they were done on;
 * open tasks take the next lessons not done and not already taken this week, starting at `startDay` (today).
 */
export function assignLessons(week: Week, courses: Course[], lookup?: LessonLookup, startDay?: number): AssignedWeek {
  const used = new Map<string, Set<number>>();
  for (const d of week.days) for (const t of d.tasks) {
    if (t.c && t.q && t.done && t.li != null) {
      const k = `${t.c}|${t.q}`;
      if (!used.has(k)) used.set(k, new Set());
      used.get(k)!.add(t.li);
    }
  }
  const ptr = new Map<string, number>();
  const assign = (t: Task): AssignedWeek['days'][number]['tasks'][number] => {
        const plain = { ...t, view: { title: t.t, source: '', progress: '', lessonIndex: null as number | null } };
        if (!t.c || !t.q) return plain;
        const co = courses.find((x) => x.id === t.c);
        const list = co?.[t.q];
        if (!co || !list || !list.length) return plain;
        const source = (t.p ?? co.name.split(' —')[0]).replace(/ · $/, '');
        const progress = `${list.filter((x) => x.done).length} de ${list.length}`;
        const view = (i: number) => ({
          title: list[i]?.t ?? t.t,
          source,
          progress,
          lessonIndex: i,
          url: lookup?.(co.id, i, t.q!)?.url ?? list[i]?.url,
        });
        if (t.done && t.li != null) return { ...t, view: view(t.li) };
        const k = `${t.c}|${t.q}`;
        let i = ptr.get(k) ?? 0;
        while (i < list.length && (list[i].done || used.get(k)?.has(i))) i++;
        ptr.set(k, i + 1);
        if (i >= list.length) return { ...t, view: { title: 'lista concluída', source, progress, lessonIndex: null } };
        return { ...t, view: view(i) };
  };
  // Today first, then the rest of the week, then earlier days: a skipped day never holds back today's lesson.
  const n = week.days.length;
  const order = Array.from({ length: n }, (_, k) => (k + (startDay ?? 0)) % n);
  const out: AssignedWeek['days'] = week.days.map((d) => ({ ...d, tasks: [] }));
  for (const i of order) out[i].tasks = week.days[i].tasks.map(assign);
  return { ...week, days: out };
}

export function weekPercent(w: Week): number {
  let total = 0;
  let done = 0;
  for (const d of w.days) for (const t of d.tasks) {
    total += t.m;
    if (t.done) done += t.m;
  }
  return total ? Math.round((done / total) * 100) : 0;
}

export function dayStatus(d: Day): 'done' | 'partial' | 'todo' | 'off' | 'empty' {
  if (d.off && !d.tasks.length) return 'off';
  if (!d.tasks.length) return 'empty';
  const n = d.tasks.filter((t) => t.done).length;
  if (n === d.tasks.length) return 'done';
  return n ? 'partial' : 'todo';
}
