import { fromMinutes, toMinutes, weekdayIndex } from './date';

export type BlockKind = 'wake' | 'mobility' | 'meal' | 'study' | 'training' | 'free' | 'winddown' | 'sleep'
  | 'errand' | 'meditation' | 'muay' | 'journal' | 'reading' | 'leisure' | 'project';
export type MealKey = 'breakfast' | 'snack_am' | 'lunch' | 'snack_pre' | 'dinner' | 'snack_pm';
export type DayVariant = 'default' | 'morning_training' | 'no_training' | 'free';
export type DayEdits = Record<string, { start?: string; end?: string }>;

export type Block = {
  key: string;
  kind: BlockKind;
  start: string;
  end: string;
  title: string;
  mealKey?: MealKey;
  /** Study split in two sessions: which half of the day's tasks this one covers. */
  half?: 1 | 2;
  /** Start follows another block: start = target.start + offset (minutes). */
  anchor?: { to: string; offset: number };
};

export const MEAL_KEYS: MealKey[] = ['breakfast', 'snack_am', 'lunch', 'snack_pre', 'dinner', 'snack_pm'];
/** The optional evening snack does not count for the food streak. */
export const MAIN_MEALS: MealKey[] = ['breakfast', 'snack_am', 'lunch', 'snack_pre', 'dinner'];

const meal = (key: MealKey, start: string, end: string, title: string, anchor?: Block['anchor']): Block => ({
  key, kind: 'meal', start, end, title, mealKey: key, ...(anchor ? { anchor } : {}),
});

/** Default day (design §5.1b). Every value is editable in Configurações and per day. */
export const DEFAULT_DAY: Block[] = [
  { key: 'wake', kind: 'wake', start: '06:30', end: '06:40', title: 'Acordar e beber água. Sem celular por 30 minutos' },
  { key: 'drive', kind: 'free', start: '06:40', end: '07:00', title: 'Levar a namorada ao trabalho. Luz do dia no caminho' },
  { key: 'mob_am', kind: 'mobility', start: '07:00', end: '07:15', title: 'Mobilidade da manhã (15 min)' },
  { key: 'shower', kind: 'free', start: '07:15', end: '07:45', title: 'Banho' },
  meal('breakfast', '07:45', '08:15', 'Café da manhã'),
  { key: 'study', kind: 'study', start: '08:30', end: '12:00', title: 'Estudo: cartões, aula, prática e novos cartões' },
  meal('snack_am', '10:15', '10:30', 'Lanche da manhã'),
  meal('lunch', '12:30', '13:00', 'Almoço'),
  { key: 'afternoon', kind: 'free', start: '13:00', end: '14:45', title: 'Faculdade, recados e projetos' },
  meal('snack_pre', '14:45', '15:00', 'Lanche pré-treino', { to: 'training', offset: -45 }),
  { key: 'training', kind: 'training', start: '15:30', end: '17:00', title: 'Treino' },
  { key: 'evening', kind: 'free', start: '17:15', end: '19:00', title: 'Portfólio, projetos e tempo livre' },
  meal('dinner', '19:00', '19:30', 'Jantar'),
  { key: 'social', kind: 'free', start: '19:30', end: '21:00', title: 'Namorada, amigos e lazer' },
  meal('snack_pm', '21:00', '21:15', 'Lanche da noite (opcional)'),
  { key: 'winddown', kind: 'winddown', start: '21:15', end: '21:45', title: 'Luz baixa. Lista de amanhã: tirar tudo da cabeça' },
  { key: 'mob_pm', kind: 'mobility', start: '21:45', end: '21:55', title: 'Mobilidade da noite (10 min)' },
  { key: 'reading', kind: 'free', start: '22:00', end: '22:30', title: 'Leitura em papel' },
  { key: 'sleep', kind: 'sleep', start: '22:30', end: '24:00', title: 'Luz apagada' },
];

/** Block times each variant changes; blocks set to null are removed. */
export type Variants = Record<Exclude<DayVariant, 'default'>, Record<string, { start: string; end: string } | null>>;
const VARIANTS: Variants = {
  morning_training: {
    training: { start: '07:30', end: '09:00' },
    mob_am: { start: '09:00', end: '09:15' },
    shower: { start: '09:15', end: '09:30' },
    breakfast: { start: '09:30', end: '10:00' },
    afternoon: { start: '10:00', end: '12:30' },
    study: { start: '13:30', end: '17:00' },
    evening: { start: '17:15', end: '19:00' },
  },
  no_training: { training: null },
  free: { study: null },
};

const duration = (b: Pick<Block, 'start' | 'end'>) => toMinutes(b.end) - toMinutes(b.start);

function moveTo(b: Block, start: string, end?: string): Block {
  const len = duration(b);
  return { ...b, start, end: end ?? fromMinutes(toMinutes(start) + len) };
}

export function effectiveSchedule(
  date: Date,
  opts: { defaults?: Block[]; variant?: DayVariant; edits?: DayEdits; trainingTitle?: string; variants?: Variants },
): Block[] {
  const isSunday = weekdayIndex(date) === 6;
  const variant: DayVariant = opts.variant ?? (isSunday ? 'no_training' : 'default');
  let blocks = (opts.defaults ?? DEFAULT_DAY).map((b) => ({ ...b }));

  if (variant !== 'default') {
    const patch = (opts.variants ?? VARIANTS)[variant];
    blocks = blocks.flatMap((b) => {
      if (!(b.key in patch)) return [b];
      const p = patch[b.key];
      return p ? [moveTo(b, p.start, p.end)] : [];
    });
  }

  for (const [key, e] of Object.entries(opts.edits ?? {})) {
    blocks = blocks.map((b) => (b.key === key && e.start ? moveTo(b, e.start, e.end) : b.key === key && e.end ? { ...b, end: e.end } : b));
  }

  // Resolve anchors after edits, so moving the target moves the anchored block. Drop orphans.
  blocks = blocks.flatMap((b) => {
    if (!b.anchor) return [b];
    const target = blocks.find((t) => t.key === b.anchor!.to);
    if (!target) return [];
    const edited = opts.edits?.[b.key]?.start;
    return [edited ? b : moveTo(b, fromMinutes(toMinutes(target.start) + b.anchor.offset))];
  });

  if (opts.trainingTitle) {
    blocks = blocks.map((b) => (b.kind === 'training' ? { ...b, title: `Treino: ${opts.trainingTitle}` } : b));
  }

  const order = new Map((opts.defaults ?? DEFAULT_DAY).map((b, i) => [b.key, i]));
  return blocks.sort((a, b) => toMinutes(a.start) - toMinutes(b.start) || (order.get(a.key) ?? 0) - (order.get(b.key) ?? 0));
}

/** The block happening at `now` (latest start wins when blocks nest) and the next one to start. */
export function currentBlock(blocks: Block[], now: Date): { current: Block | null; next: Block | null } {
  const m = now.getHours() * 60 + now.getMinutes();
  let current: Block | null = null;
  for (const b of blocks) {
    if (toMinutes(b.start) <= m && m < toMinutes(b.end) && (!current || toMinutes(b.start) >= toMinutes(current.start))) current = b;
  }
  const next = blocks.find((b) => toMinutes(b.start) > m) ?? null;
  return { current, next };
}
