import type { DayEdits, DayVariant, MealKey } from '../schedule';

export interface Store {
  get<T>(path: string): Promise<T | null>;
  set(path: string, data: unknown): Promise<void>;
  del(path: string): Promise<void>;
  list<T>(collection: string): Promise<(T & { id: string })[]>;
}

/** Everything about one calendar day that is not the study week: schedule changes and check-offs. */
export type DayRecord = {
  date: string;
  variant: DayVariant;
  edits: DayEdits;
  meals: Partial<Record<MealKey, boolean>>;
  training: boolean;
  mobility: { am: boolean; pm: boolean };
  /** Any other habit, by block key: meditation, muay, journal, reading… */
  done?: Record<string, boolean>;
  /** Which weekday's version of a meal was chosen (0 = Monday). */
  mealChoice?: Partial<Record<MealKey, number>>;
};

export function emptyDay(date: string): DayRecord {
  return { date, variant: 'default', edits: {}, meals: {}, training: false, mobility: { am: false, pm: false }, done: {}, mealChoice: {} };
}
