import type { Block, BlockKind } from './schedule';
import type { DayRecord } from './store/types';

export type Category = 'estudo' | 'corpo' | 'comida' | 'mente' | 'lazer' | 'rotina';

const CAT: Record<BlockKind, Category> = {
  study: 'estudo', project: 'estudo', training: 'corpo', muay: 'corpo', mobility: 'corpo', meal: 'comida',
  meditation: 'mente', journal: 'mente', reading: 'mente', leisure: 'lazer', free: 'rotina',
  errand: 'rotina', wake: 'rotina', winddown: 'rotina', sleep: 'rotina',
};
export const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: 'estudo', label: 'Estudo', color: 'var(--c-estudo)' },
  { id: 'corpo', label: 'Corpo', color: 'var(--c-corpo)' },
  { id: 'comida', label: 'Comida', color: 'var(--c-comida)' },
  { id: 'mente', label: 'Mente', color: 'var(--c-mente)' },
  { id: 'lazer', label: 'Lazer', color: 'var(--c-lazer)' },
  { id: 'rotina', label: 'Rotina', color: 'var(--c-rotina)' },
];
export const categoryOf = (b: Block) => CAT[b.kind];
export const colorOf = (b: Block) => CATEGORIES.find((c) => c.id === categoryOf(b))!.color;

/** Names in public/3d/e-*.webp (see Icon3D). */
const ICON: Record<BlockKind, string> = {
  wake: 'relogio', errand: 'moto', mobility: 'estrela', free: 'casa', meditation: 'lotus', meal: 'prato', study: 'livros-i', project: 'notebook', training: 'peso',
  muay: 'luva', leisure: 'jogo', journal: 'nota', reading: 'livro', winddown: 'lua', sleep: 'sono',
};
export const iconOf = (b: Block) => (b.key === 'shower' ? 'banho' : ICON[b.kind]);

const LINK: Partial<Record<BlockKind, string>> = {
  study: '/estudos', training: '/treino', mobility: '/treino', meal: '/alimentacao',
  meditation: '/mente?ver=meditar', journal: '/mente?ver=diario', reading: '/mente?ver=livros',
};
export const linkOf = (b: Block) => LINK[b.kind];

/** Blocks that count in the day's chart. Leisure, errands and the optional snack don't. */
export const counts = (b: Block) => ['study', 'project', 'training', 'muay', 'mobility', 'meal', 'meditation', 'journal', 'reading'].includes(b.kind) && b.key !== 'snack_pm';

/** The three habits that matter most in the first weeks. */
export const isEssential = (b: Block) => b.kind === 'study' || b.kind === 'training' || b.kind === 'meditation';

/** The day's study tasks that belong to a study block. */
export function tasksOf<T>(b: Block, study: T[]): T[] {
  if (!b.half) return study;
  const mid = Math.ceil(study.length / 2);
  return b.half === 1 ? study.slice(0, mid) : study.slice(mid);
}

export function isDone(b: Block, rec: DayRecord, study: { done: boolean }[]): boolean {
  if (b.kind === 'study') {
    const mine = tasksOf(b, study);
    return study.length > 0 && (mine.length ? mine : study).every((t) => t.done);
  }
  if (b.kind === 'meal') return !!rec.meals[b.mealKey!];
  if (b.kind === 'training') return rec.training;
  if (b.key === 'mob_am') return rec.mobility.am;
  if (b.key === 'mob_pm') return rec.mobility.pm;
  return !!rec.done?.[b.key];
}

/** The change to the day that checks a block. Study is checked task by task, in Estudos. */
export function donePatch(b: Block, rec: DayRecord, on: boolean): Partial<DayRecord> {
  if (b.kind === 'meal') return { meals: { ...rec.meals, [b.mealKey!]: on } };
  if (b.kind === 'training') return { training: on };
  if (b.key === 'mob_am') return { mobility: { ...rec.mobility, am: on } };
  if (b.key === 'mob_pm') return { mobility: { ...rec.mobility, pm: on } };
  return { done: { ...rec.done, [b.key]: on } };
}

export function dayProgress(blocks: Block[], rec: DayRecord, study: { done: boolean; m?: number }[]) {
  // Keep the session split, but an empty review alone earns no progress or XP.
  const scheduled = blocks.filter(b => {
    if (b.kind !== 'study') return true;
    const tasks = tasksOf(b, study);
    return !study.length || (tasks.length ? tasks : study).some(task => task.m !== 0);
  });
  const by = CATEGORIES.map((c) => {
    const mine = scheduled.filter((b) => counts(b) && categoryOf(b) === c.id);
    return { ...c, total: mine.length, done: mine.filter((b) => isDone(b, rec, study)).length };
  }).filter((c) => c.total);
  const total = by.reduce((n, c) => n + c.total, 0);
  const done = by.reduce((n, c) => n + c.done, 0);
  return { by, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}
