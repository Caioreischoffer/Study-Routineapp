'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Toasts, type ToastItem } from '@/components/ui/Toasts';
import { iso, mondayOf } from './date';
import { emptyDay, type DayRecord, type Store } from './store/types';
import type { Book, Card, Course, JournalEntry, LiftLog, Roadmap, Settings, Week } from './types';
import { templateWeek } from './week';
import { seedCourses } from '@/content';

type ConfirmOpts = { title: string; body: string; yes?: string };

export type AppData = {
  ready: boolean;
  store: Store;
  /** The clock the app uses (fixed in tests). */
  now: Date;
  today: string;
  settings: Settings;
  cards: Card[];
  courses: Course[];
  weeks: Record<string, Week>;
  days: Record<string, DayRecord>;
  roadmap: Roadmap;
  /** Saved books by id; `shelf()` merges them with the starting list. */
  books: Record<string, Book>;
  lifts: Record<string, LiftLog>;
  journal: Record<string, JournalEntry>;
  saveBook(b: Book): void;
  saveLift(l: LiftLog): void;
  saveJournal(e: JournalEntry): void;
  /** Stored week, or the suggested template (not saved until changed). */
  week(id: string): Week;
  day(date: string): DayRecord;
  saveWeek(w: Week): void;
  saveDay(d: DayRecord): void;
  saveCard(c: Card): void;
  deleteCard(id: string): void;
  saveCourse(c: Course): void;
  deleteCourse(id: string): void;
  saveSettings(s: Settings): void;
  saveRoadmap(r: Roadmap): void;
  reload(): Promise<void>;
  toast(msg: string, error?: boolean): void;
  confirm(opts: ConfirmOpts): Promise<boolean>;
};

const Ctx = createContext<AppData | null>(null);

export function useAppData(): AppData {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppData outside AppDataProvider');
  return v;
}

const byId = <T extends { id: string }>(xs: T[]) => Object.fromEntries(xs.map((x) => [x.id, x]));

export function AppDataProvider({ store, now: fixedNow, children }: { store: Store; now?: Date; children: ReactNode }) {
  const [now, setNow] = useState(() => fixedNow ?? new Date());
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>({ uni: false });
  const [cards, setCards] = useState<Card[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [weeks, setWeeks] = useState<Record<string, Week>>({});
  const [days, setDays] = useState<Record<string, DayRecord>>({});
  const [roadmap, setRoadmap] = useState<Roadmap>({ done: {} });
  const [books, setBooks] = useState<Record<string, Book>>({});
  const [lifts, setLifts] = useState<Record<string, LiftLog>>({});
  const [journal, setJournal] = useState<Record<string, JournalEntry>>({});
  const [loadError, setLoadError] = useState('');
  const writes = useRef(0);
  const loading = useRef(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [ask, setAsk] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const queue = useRef(new Map<string, Promise<void>>());
  const nextToast = useRef(0);

  // Keep the clock moving (once a minute) unless a fixed time was given.
  useEffect(() => {
    if (fixedNow) return;
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, [fixedNow]);

  const toast = useCallback((msg: string, error?: boolean) => {
    const id = ++nextToast.current;
    setToasts((t) => [...t, { id, msg, error }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), error ? 7000 : 3000);
  }, []);

  /** Writes to the same document run in order; failures surface as a toast. */
  const write = useCallback(
    (path: string, op: () => Promise<void>) => {
      writes.current++;
      const prev = queue.current.get(path) ?? Promise.resolve();
      const next = prev.then(op).catch((e: unknown) => toast(`Não consegui salvar: ${e instanceof Error ? e.message : String(e)}`, true));
      queue.current.set(path, next);
    },
    [toast],
  );

  const reload = useCallback(async (quiet = false) => {
    if (quiet && loading.current) return;
    loading.current = true;
    try {
      await Promise.all(queue.current.values());
      const before = writes.current;
      const [s, c, co, w, d, r, bk, lf, jr] = await Promise.all([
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
      // Something was changed while reading: what is on screen is newer, so leave it for the next refresh.
      if (quiet && writes.current !== before) return;
      let courses = co;
      if (!s && co.length === 0) {
        // First run on this store: add the plan's courses so today's lessons have links and guides.
        // Saved in the background through the write queue: loading never waits on it, a failure shows one toast.
        const seeded = (courses = seedCourses());
        write('settings/main', async () => {
          for (const x of seeded) await store.set(`courses/${x.id}`, x);
          await store.set('settings/main', { uni: false });
        });
      }
      setSettings(s ?? { uni: false });
      setCards(c);
      setCourses(courses);
      setWeeks(byId(w));
      setDays(Object.fromEntries(d.map(({ id, ...x }) => [id, { ...emptyDay(id), ...x } as DayRecord])));
      setRoadmap(r ?? { done: {} });
      setBooks(byId(bk));
      setLifts(byId(lf));
      setJournal(byId(jr));
      setLoadError('');
      setReady(true);
      const bad = (store as Store & { errors?: string[] }).errors?.length ?? 0;
      if (bad) toast(`${bad} ${bad === 1 ? 'item salvo não pôde ser lido' : 'itens salvos não puderam ser lidos'} e ${bad === 1 ? 'foi ignorado' : 'foram ignorados'}.`, true);
    } catch (e) {
      // Never show an empty app here: a check on top of it would overwrite the saved day.
      if (!quiet) setLoadError(e instanceof Error ? e.message : String(e));
    } finally {
      loading.current = false;
    }
  }, [store, toast, write]);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Pick up changes made elsewhere (other device, Claude) when the app comes back to the screen or online.
  useEffect(() => {
    if (!ready) return;
    const back = () => document.visibilityState === 'visible' && void reload(true);
    document.addEventListener('visibilitychange', back);
    window.addEventListener('online', back);
    return () => {
      document.removeEventListener('visibilitychange', back);
      window.removeEventListener('online', back);
    };
  }, [ready, reload]);

  const value = useMemo<AppData>(() => {
    const today = iso(now);
    return {
      ready,
      store,
      now,
      today,
      settings,
      cards,
      courses,
      weeks,
      days,
      roadmap,
      books,
      lifts,
      journal,
      saveBook(b) {
        const saved = { ...b, updated: today };
        setBooks((x) => ({ ...x, [b.id]: saved }));
        write(`books/${b.id}`, () => store.set(`books/${b.id}`, saved));
      },
      saveLift(l) {
        setLifts((x) => ({ ...x, [l.date]: l }));
        write(`lifts/${l.date}`, () => store.set(`lifts/${l.date}`, l));
      },
      saveJournal(e) {
        setJournal((x) => ({ ...x, [e.date]: e }));
        write(`journal/${e.date}`, () => store.set(`journal/${e.date}`, e));
      },
      week: (id) => weeks[id] ?? templateWeek(id, settings.uni),
      day: (date) => days[date] ?? emptyDay(date),
      saveWeek(w) {
        const saved = { ...w, planned: true };
        setWeeks((x) => ({ ...x, [w.id]: saved }));
        write(`weeks/${w.id}`, () => store.set(`weeks/${w.id}`, saved));
      },
      saveDay(d) {
        setDays((x) => ({ ...x, [d.date]: d }));
        write(`days/${d.date}`, () => store.set(`days/${d.date}`, d));
      },
      saveCard(c) {
        setCards((x) => [...x.filter((y) => y.id !== c.id), c]);
        write(`cards/${c.id}`, () => store.set(`cards/${c.id}`, c));
      },
      deleteCard(id) {
        setCards((x) => x.filter((y) => y.id !== id));
        write(`cards/${id}`, () => store.del(`cards/${id}`));
      },
      saveCourse(c) {
        setCourses((x) => [...x.filter((y) => y.id !== c.id), c]);
        write(`courses/${c.id}`, () => store.set(`courses/${c.id}`, c));
      },
      deleteCourse(id) {
        setCourses((x) => x.filter((y) => y.id !== id));
        write(`courses/${id}`, () => store.del(`courses/${id}`));
      },
      saveSettings(s) {
        setSettings(s);
        write('settings/main', () => store.set('settings/main', s));
      },
      saveRoadmap(r) {
        setRoadmap(r);
        write('roadmap/main', () => store.set('roadmap/main', r));
      },
      reload: () => reload(),
      toast,
      confirm: (opts) => new Promise<boolean>((resolve) => setAsk({ ...opts, resolve })),
    };
  }, [ready, store, now, settings, cards, courses, weeks, days, roadmap, books, lifts, journal, write, reload, toast]);

  const answer = (v: boolean) => {
    ask?.resolve(v);
    setAsk(null);
  };

  return (
    <Ctx.Provider value={value}>
      {loadError && !ready ? (
        <div role="alert" className="mx-auto mt-16 grid max-w-md gap-3 rounded-xl border border-ln bg-sf p-5">
          <h1 className="text-xl font-bold">Não consegui carregar seus dados</h1>
          <p className="text-ink2">Eles continuam salvos. Confira a internet e tente de novo. ({loadError})</p>
          <Button variant="primary" className="w-fit" onClick={() => { setLoadError(''); void reload(); }}>Tentar de novo</Button>
        </div>
      ) : children}
      <Toasts items={toasts} />
      <Dialog open={!!ask} onClose={() => answer(false)} title={ask?.title ?? ''} tone="danger">
        <p className="text-ink2">{ask?.body}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={() => answer(false)}>Cancelar</Button>
          <Button variant="danger" onClick={() => answer(true)}>{ask?.yes ?? 'Apagar'}</Button>
        </div>
      </Dialog>
    </Ctx.Provider>
  );
}

/** Id of the week (its Monday) that contains `d`. */
export const weekIdOf = (d: Date) => iso(mondayOf(d));
