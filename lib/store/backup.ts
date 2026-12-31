import type { Book, Card, Course, JournalEntry, LiftLog, Roadmap, Settings, Week } from '../types';
import type { DayRecord, Store } from './types';

export type BackupV3 = {
  app: 'plano27';
  version: 3;
  exported: string;
  settings: Settings;
  cards: Card[];
  courses: Course[];
  weeks: Week[];
  days: DayRecord[];
  roadmap: Roadmap | null;
  books?: Book[];
  lifts?: LiftLog[];
  journal?: JournalEntry[];
};

const NOT_BACKUP = 'este arquivo não é um backup deste app';
type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const arr = (x: unknown): Obj[] => (Array.isArray(x) ? x.filter(isObj) : []);

/** Accepts v2 (version 1) and v3 backups; fills fields older data may lack. */
export function parseBackup(json: unknown): BackupV3 {
  if (!isObj(json) || json.app !== 'plano27' || !Array.isArray(json.cards) || !Array.isArray(json.courses) || !Array.isArray(json.weeks)) {
    throw new Error(NOT_BACKUP);
  }
  const cards = arr(json.cards).filter((c) => typeof c.id === 'string').map((c) => ({
    ivl: 0, ease: 2.5, reps: 0, hist: [], top: '', pts: [], created: '', due: '', con: '', ...c,
  })) as unknown as Card[];
  const courses = arr(json.courses).filter((c) => typeof c.id === 'string').map((c) => ({
    plat: '', st: 'ativo', o: 0, aulas: [], prat: [], name: String(c.id), ...c,
  })) as unknown as Course[];
  const weeks = arr(json.weeks).filter((w) => typeof w.id === 'string' && Array.isArray(w.days)).map((w) => ({ planned: true, ...w })) as Week[];
  const days = arr(json.days).filter((d) => typeof d.date === 'string') as DayRecord[];
  return {
    app: 'plano27',
    version: 3,
    exported: typeof json.exported === 'string' ? json.exported : '',
    settings: (isObj(json.settings) ? json.settings : { uni: false }) as Settings,
    cards,
    courses,
    weeks,
    days,
    roadmap: isObj(json.roadmap) ? (json.roadmap as Roadmap) : null,
    books: arr(json.books).filter((x) => typeof x.id === 'string') as unknown as Book[],
    lifts: arr(json.lifts).filter((x) => typeof x.date === 'string' && isObj(x.sets)) as unknown as LiftLog[],
    journal: arr(json.journal).filter((x) => typeof x.date === 'string') as unknown as JournalEntry[],
  };
}

export async function exportBackup(store: Store): Promise<BackupV3> {
  const [settings, cards, courses, weeks, days, roadmap, books, lifts, journal] = await Promise.all([
    store.get<Settings>('settings/main'),
    store.list<Card>('cards'),
    store.list<Course>('courses'),
    store.list<Week>('weeks'),
    store.list<DayRecord>('days'),
    store.get<Roadmap>('roadmap/main'),
    store.list<Book>('books'),
    store.list<LiftLog>('lifts'),
    store.list<JournalEntry>('journal'),
  ]);
  return {
    app: 'plano27',
    version: 3,
    exported: new Date().toISOString(),
    settings: settings ?? { uni: false },
    cards,
    courses,
    weeks,
    days: days.map(({ id: _id, ...d }) => d as DayRecord),
    roadmap,
    books,
    lifts,
    journal,
  };
}

/** Replaces cards, courses and settings; overwrites weeks and days with the same id. */
export async function restoreBackup(store: Store, data: BackupV3): Promise<void> {
  const keepCards = new Set(data.cards.map((c) => c.id));
  const keepCourses = new Set(data.courses.map((c) => c.id));
  const [oldCards, oldCourses] = await Promise.all([store.list('cards'), store.list('courses')]);
  await Promise.all([
    ...oldCards.filter((c) => !keepCards.has(c.id)).map((c) => store.del(`cards/${c.id}`)),
    ...oldCourses.filter((c) => !keepCourses.has(c.id)).map((c) => store.del(`courses/${c.id}`)),
    ...data.cards.map((c) => store.set(`cards/${c.id}`, c)),
    ...data.courses.map((c) => store.set(`courses/${c.id}`, c)),
    ...data.weeks.map((w) => store.set(`weeks/${w.id}`, w)),
    ...data.days.map((d) => store.set(`days/${d.date}`, d)),
    ...(data.books ?? []).map((b) => store.set(`books/${b.id}`, b)),
    ...(data.lifts ?? []).map((l) => store.set(`lifts/${l.date}`, l)),
    ...(data.journal ?? []).map((e) => store.set(`journal/${e.date}`, e)),
    store.set('settings/main', data.settings),
    ...(data.roadmap ? [store.set('roadmap/main', data.roadmap)] : []),
  ]);
}
