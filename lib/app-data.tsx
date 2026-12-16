'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Toasts, type ToastItem } from '@/components/ui/Toasts';
import { iso, mondayOf } from './date';
import { emptyDay, type DayRecord, type Store } from './store/types';
import type { Card, Course, Roadmap, Settings, Week } from './types';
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
      const prev = queue.current.get(path) ?? Promise.resolve();
      const next = prev.then(op).catch((e: unknown) => toast(`Não consegui salvar: ${e instanceof Error ? e.message : String(e)}`, true));
      queue.current.set(path, next);
    },
    [toast],
  );

  const reload = useCallback(async () => {
    try {
      const [s, c, co, w, d, r] = await Promise.all([
        store.get<Settings>('settings/main'),
        store.list<Card>('cards'),
        store.list<Course>('courses'),
        store.list<Week>('weeks'),
        store.list<DayRecord>('days'),
        store.get<Roadmap>('roadmap/main'),
      ]);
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
      const bad = (store as Store & { errors?: string[] }).errors?.length ?? 0;
      if (bad) toast(`${bad} ${bad === 1 ? 'item salvo não pôde ser lido' : 'itens salvos não puderam ser lidos'} e ${bad === 1 ? 'foi ignorado' : 'foram ignorados'}.`, true);
    } catch (e) {
      toast(`Não consegui carregar seus dados: ${e instanceof Error ? e.message : String(e)}`, true);
    } finally {
      setReady(true);
    }
  }, [store, toast, write]);

  useEffect(() => {
    void reload();
  }, [reload]);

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
      reload,
      toast,
      confirm: (opts) => new Promise<boolean>((resolve) => setAsk({ ...opts, resolve })),
    };
  }, [ready, store, now, settings, cards, courses, weeks, days, roadmap, write, reload, toast]);

  const answer = (v: boolean) => {
    ask?.resolve(v);
    setAsk(null);
  };

  return (
    <Ctx.Provider value={value}>
      {children}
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
