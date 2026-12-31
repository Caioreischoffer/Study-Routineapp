import { addDays, fromMinutes, iso, toMinutes, weekdayIndex } from './date';
import type { Block, BlockKind, MealKey, Variants } from './schedule';

/** The new routine is live from 31 Dec 2026 (Caio's request); earlier days keep the old one, so history never changes. */
export const ROUTINE_START = '2026-12-31';
/** Muay Thai classes start with the new year's first week. */
export const MUAY_START = '2027-01-04';
export const isNewRoutine = (date: string) => date >= ROUTINE_START;

const b = (key: string, kind: BlockKind, start: string, end: string, title: string): Block => ({ key, kind, start, end, title });
const meal = (key: MealKey, start: string, end: string, title: string, anchor?: Block['anchor']): Block => ({
  key, kind: 'meal', start, end, title, mealKey: key, ...(anchor ? { anchor } : {}),
});

const WEEKDAY: Block[] = [
  b('wake', 'wake', '06:30', '06:45', 'Acordar e se arrumar'),
  b('drive', 'errand', '06:45', '07:15', 'Levar a namorada ao trabalho'),
  b('mob_am', 'mobility', '07:15', '07:30', 'Alongamento'),
  b('shower', 'free', '07:30', '07:45', 'Banho'),
  b('meditation', 'meditation', '07:45', '08:00', 'Meditação'),
  meal('breakfast', '08:00', '08:30', 'Café da manhã'),
  { ...b('study', 'study', '08:30', '10:15', 'Estudo: 1ª sessão'), half: 1 },
  meal('snack_am', '10:15', '10:30', 'Pausa e lanche da manhã'),
  { ...b('study2', 'study', '10:30', '12:15', 'Estudo: 2ª sessão'), half: 2 },
  meal('lunch', '12:30', '13:15', 'Almoço'),
  b('afternoon', 'free', '13:15', '14:00', 'Tempo livre ou pendências'),
  meal('snack_pre', '14:00', '14:15', 'Lanche pré-treino', { to: 'training', offset: -30 }),
  b('training', 'training', '14:30', '15:40', 'Academia'),
  b('pickup', 'errand', '15:40', '16:20', 'Buscar a namorada'),
  b('light', 'project', '16:30', '18:00', 'Estudo leve: soft skill, portfólio ou projeto'),
  b('games', 'leisure', '18:00', '19:00', 'Tempo livre'),
  meal('dinner', '19:00', '19:30', 'Jantar'),
  b('evening', 'leisure', '19:30', '21:00', 'Namorada, amigos e lazer'),
  meal('snack_pm', '21:00', '21:15', 'Lanche da noite (opcional)'),
  b('mob_pm', 'mobility', '21:15', '21:30', 'Alongamento da noite'),
  b('journal', 'journal', '21:30', '21:40', 'Diário'),
  b('reading', 'reading', '21:40', '22:10', 'Leitura'),
  b('winddown', 'winddown', '22:10', '22:30', 'Luz baixa e preparar o amanhã'),
  b('sleep', 'sleep', '22:30', '24:00', 'Dormir'),
];

/** Class days, Monday = 0: the school only has Monday, Wednesday and Friday; Wednesday is left free. */
export const MUAY_DAYS = [0, 4];

/** Class at 19:00, dinner after it. */
const MUAY_DAY: Block[] = WEEKDAY.flatMap((x) => {
  if (x.key === 'games') return [{ ...x, end: '18:30' }];
  if (x.key === 'dinner') return [b('muay', 'muay', '19:00', '20:00', 'Muay Thai'), { ...x, start: '20:20', end: '21:00' }];
  return x.key === 'evening' ? [] : [x];
});

const WEEKEND: Block[] = [
  b('wake', 'wake', '07:30', '08:00', 'Acordar sem pressa'),
  b('mob_am', 'mobility', '08:00', '08:15', 'Alongamento'),
  b('meditation', 'meditation', '08:15', '08:30', 'Meditação'),
  meal('breakfast', '08:30', '09:00', 'Café da manhã'),
  b('study', 'study', '09:30', '12:00', 'Estudo'),
  meal('snack_am', '10:30', '10:45', 'Pausa e lanche da manhã'),
  meal('lunch', '12:30', '13:30', 'Almoço'),
  b('afternoon', 'leisure', '13:30', '19:00', 'Tempo livre: jogos, série, sair'),
  meal('dinner', '19:00', '19:45', 'Jantar'),
  b('evening', 'leisure', '19:45', '21:00', 'Tempo livre'),
  meal('snack_pm', '21:00', '21:15', 'Lanche da noite (opcional)'),
  b('mob_pm', 'mobility', '21:15', '21:30', 'Alongamento da noite'),
  b('journal', 'journal', '21:30', '21:40', 'Diário'),
  b('reading', 'reading', '21:40', '22:10', 'Leitura'),
  b('winddown', 'winddown', '22:10', '22:30', 'Luz baixa e preparar o amanhã'),
  b('sleep', 'sleep', '22:30', '24:00', 'Dormir'),
];

/** The normal day for a date, with the times moved in Configurações. */
export function baseDay(date: Date, times?: { week?: Record<string, string>; weekend?: Record<string, string> }): Block[] {
  const i = weekdayIndex(date);
  const muay = MUAY_DAYS.includes(i) && iso(date) >= MUAY_START;
  const base = i > 4 ? WEEKEND : muay ? MUAY_DAY : WEEKDAY;
  const moved = (i > 4 ? times?.weekend : times?.week) ?? {};
  return base.map((x) => {
    const start = moved[x.key];
    if (!start || (x.key === 'dinner' && muay)) return { ...x };
    return { ...x, start, end: fromMinutes(toMinutes(start) + toMinutes(x.end) - toMinutes(x.start)) };
  });
}

export const VARIANTS_2027: Variants = {
  morning_training: {
    breakfast: { start: '07:30', end: '07:45' },
    mob_am: { start: '07:15', end: '07:30' },
    training: { start: '08:15', end: '09:30' },
    shower: { start: '09:40', end: '09:55' },
    meditation: { start: '09:55', end: '10:10' },
    afternoon: { start: '10:30', end: '12:00' },
    study: { start: '13:15', end: '14:20' },
    study2: { start: '14:30', end: '15:35' },
  },
  no_training: { training: null, muay: null },
  free: { study: null, study2: null },
};

/** Monday-first dates of the week that contains `d`. */
export const weekDates = (d: Date) => Array.from({ length: 7 }, (_, i) => iso(addDays(d, i - weekdayIndex(d))));
