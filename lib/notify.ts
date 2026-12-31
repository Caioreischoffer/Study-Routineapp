import { toMinutes } from './date';
import { isDone, linkOf } from './habits';
import type { Block, BlockKind } from './schedule';
import type { DayRecord } from './store/types';
import type { Settings } from './types';

/** Reminder types, with how many minutes before the start they arrive and whether they start on. */
export const REMINDERS: { kind: BlockKind; label: string; lead: number; on: boolean }[] = [
  { kind: 'mobility', label: 'Alongamento', lead: 0, on: false },
  { kind: 'meditation', label: 'Meditação', lead: 0, on: true },
  { kind: 'study', label: 'Estudo', lead: 5, on: true },
  { kind: 'meal', label: 'Refeições principais', lead: 0, on: true },
  { kind: 'training', label: 'Academia', lead: 15, on: true },
  { kind: 'errand', label: 'Levar e buscar a namorada', lead: 10, on: false },
  { kind: 'muay', label: 'Muay Thai', lead: 30, on: true },
  { kind: 'journal', label: 'Diário', lead: 0, on: true },
  { kind: 'reading', label: 'Leitura', lead: 0, on: true },
];
export const reminderOn = (kind: BlockKind, s: Settings) => s.notifications?.[kind] ?? REMINDERS.find((r) => r.kind === kind)?.on ?? false;

export type Reminder = { key: string; at: number; title: string; body: string; url: string };
const SMALL_MEALS = ['snack_am', 'snack_pre', 'snack_pm'];

/** Every reminder of a day, in minutes since midnight, skipping what is already done. */
export function remindersFor(blocks: Block[], rec: DayRecord, settings: Settings): Reminder[] {
  return blocks.flatMap((b) => {
    const r = REMINDERS.find((x) => x.kind === b.kind);
    if (!r || !reminderOn(b.kind, settings) || SMALL_MEALS.includes(b.key) || isDone(b, rec, [])) return [];
    return [{ key: b.key, at: toMinutes(b.start) - r.lead, title: r.lead ? `${b.title} às ${b.start}` : `Agora: ${b.title}`, body: `${b.start} às ${b.end}`, url: linkOf(b) ?? '/rotina' }];
  });
}

/** Reminders due now, with a few minutes of tolerance so a late run doesn't lose one. */
export const dueNow = (all: Reminder[], minute: number, tolerance = 4) => all.filter((r) => r.at <= minute && minute - r.at <= tolerance);
