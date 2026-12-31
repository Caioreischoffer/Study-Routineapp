import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import AlimentacaoPage from '@/app/alimentacao/page';
import CalendarioPage from '@/app/calendario/page';
import MentePage from '@/app/mente/page';
import HojePage from '@/app/rotina/page';
import TreinoPage from '@/app/treino/page';
import TrilhaPage from '@/app/estudos/trilha/page';
import { BOOKS, shelf } from '@/content/books';
import { SESSIONS } from '@/content/meditation';
import { mealOptions, WEEK_PLAN } from '@/content/nutrition/plan';
import { EXERCISES, WORKOUT_WEEK } from '@/content/workouts';
import { iso, toMinutes } from '@/lib/date';
import { isDone } from '@/lib/habits';
import { dueNow, remindersFor } from '@/lib/notify';
import type { MealKey } from '@/lib/schedule';
import { emptyDay, type DayRecord } from '@/lib/store/types';
import { scheduleFor, streaksFor } from '@/lib/today';
import type { Book, LiftLog } from '@/lib/types';
import { templateWeek } from '@/lib/week';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/rotina' }));
const MON = new Date(2027, 0, 4, 14, 40);
const day = (n: number, h = 9, m = 0) => new Date(2027, 0, 4 + n, h, m);
const sched = (n: number, rec: Partial<DayRecord> = {}, s = { uni: false }) => scheduleFor(day(n), { ...emptyDay(iso(day(n))), ...rec }, s);

describe('new routine', () => {
  it('keeps the old routine before it', () => {
    expect(scheduleFor(new Date(2026, 11, 30), emptyDay('2026-12-30'), { uni: false }).some((b) => b.key === 'meditation')).toBe(false);
  });
  it('is live on 31 Dec: no kickboxing, and Muay Thai only from 4 January', () => {
    const at = (d: Date) => scheduleFor(d, emptyDay(iso(d)), { uni: false }).map((b) => b.title).join('|');
    expect(at(new Date(2026, 11, 31))).toContain('Treino: Inferior');
    expect(at(new Date(2026, 11, 31))).not.toMatch(/kickboxing/i);
    expect(at(new Date(2027, 0, 1))).not.toContain('Muay Thai');
    expect(at(new Date(2027, 0, 4))).toContain('Muay Thai');
  });
  it('splits the day\'s study tasks between the two sessions', () => {
    const [a, b] = sched(0).filter((x) => x.kind === 'study');
    const tasks = [true, true, false, false].map((done) => ({ done }));
    expect([isDone(a, emptyDay('x'), tasks), isDone(b, emptyDay('x'), tasks)]).toEqual([true, false]);
    expect(isDone(b, emptyDay('x'), [])).toBe(false);
  });
  it('has the agreed times on Monday', () => {
    const at = Object.fromEntries(sched(0).map((b) => [b.key, b.start]));
    expect(at).toMatchObject({ wake: '06:30', drive: '06:45', mob_am: '07:15', shower: '07:30', meditation: '07:45', breakfast: '08:00', study: '08:30', study2: '10:30', lunch: '12:30', training: '14:30', pickup: '15:40', light: '16:30', games: '18:00', muay: '19:00', dinner: '20:20', mob_pm: '21:15', journal: '21:30', reading: '21:40', sleep: '22:30' });
    expect(sched(0).find((b) => b.key === 'training')?.title).toBe('Treino: Push');
  });
  it('has Muay Thai at 19:00 on Monday and Friday only, and never on a leg day', () => {
    expect([0, 1, 2, 3, 4, 5, 6].filter((n) => sched(n).some((b) => b.kind === 'muay' && b.start === '19:00'))).toEqual([0, 4]);
    for (const n of [0, 4]) expect(['pernas', 'inferior']).not.toContain(WORKOUT_WEEK[n]!.id);
    expect([0, 1, 2, 3, 4, 5, 6].filter((n) => sched(n).some((b) => b.kind === 'training'))).toEqual([0, 1, 2, 3, 4]);
  });
  it('never overlaps, except the snack inside the study block', () => {
    for (let n = 0; n < 7; n++) for (const variant of ['default', 'morning_training', 'no_training', 'free'] as const) {
      const b = sched(n, { variant }).filter((x) => x.key !== 'snack_am' && x.key !== 'snack_pre');
      b.slice(1).forEach((x, i) => expect(toMinutes(x.start), `${n} ${variant} ${b[i].key}→${x.key}`).toBeGreaterThanOrEqual(toMinutes(b[i].end)));
    }
  });
  it('needs gym and class on a Muay Thai day; the weekend does not break the streak', () => {
    const days = Object.fromEntries([0, 1, 2, 3, 4].map((n) => { const d = iso(day(n)); return [d, { ...emptyDay(d), training: true, done: { muay: true } }]; }));
    const run = () => streaksFor({ weeks: {}, days, today: iso(day(7)), currentWeek: templateWeek('2027-01-11', false) }).training.current;
    expect(run()).toBe(5);
    days[iso(day(4))].done = { muay: false };
    expect(run()).toBe(0);
  });
});

describe('reminders', () => {
  it('come at the right minute, once relevant, and skip what is done', () => {
    const rec = emptyDay(iso(day(0)));
    const all = remindersFor(sched(0), rec, { uni: false });
    expect(dueNow(all, toMinutes('14:15')).map((r) => r.key)).toEqual(['training']);
    expect(dueNow(all, toMinutes('18:30')).map((r) => r.key)).toEqual(['muay']);
    expect(dueNow(all, toMinutes('03:00'))).toEqual([]);
    expect(remindersFor(sched(0), { ...rec, training: true }, { uni: false }).some((r) => r.key === 'training')).toBe(false);
    expect(remindersFor(sched(0), rec, { uni: false, notifications: { muay: false } }).some((r) => r.key === 'muay')).toBe(false);
  });
});

describe('workouts', () => {
  it('every exercise and swap exists and has both photos', () => {
    for (const w of WORKOUT_WEEK) for (const i of w?.items ?? []) expect(EXERCISES[i.ex], i.ex).toBeDefined();
    for (const e of Object.values(EXERCISES)) {
      for (const n of [0, 1]) expect(existsSync(`public/exercicios/${e.img}-${n}.webp`), e.img).toBe(true);
      for (const a of e.alt) expect(EXERCISES[a], a).toBeDefined();
    }
  });
  it('logs a set, shows the last load and swaps a machine', async () => {
    const { store } = renderWithData(<TreinoPage />, { now: MON });
    const card = await screen.findByRole('article', { name: 'Supino na máquina' });
    await userEvent.type(within(card).getByLabelText('Carga (kg)'), '20');
    await userEvent.click(within(card).getByRole('button', { name: 'Mais carga (kg)' }));
    for (let i = 0; i < 2; i++) await userEvent.click(within(card).getByRole('button', { name: 'Mais repetições' }));
    await userEvent.click(within(card).getByRole('button', { name: 'Série 1 feita' }));
    await waitFor(async () => expect((await store.get<LiftLog>('lifts/2027-01-04'))?.sets.supino_maquina).toEqual([{ kg: 22.5, reps: 10 }]));
    await userEvent.click(within(card).getByRole('button', { name: /^Ajuda com/ }));
    await userEvent.click(screen.getByRole('button', { name: /Flexão de braço/ }));
    expect(await screen.findByRole('article', { name: 'Flexão de braço' })).toBeInTheDocument();
  });
});

describe('meals', () => {
  it('have 3 different options, main meals within 25% of each other in energy', () => {
    WEEK_PLAN.forEach((d, i) => (Object.keys(d.meals) as MealKey[]).forEach((k) => {
      const o = mealOptions(i, k);
      expect(o, `${i} ${k}`).toHaveLength(3);
      if (['breakfast', 'lunch', 'dinner'].includes(k)) for (const x of o) expect(Math.abs(x.totals.kcal / o[0].totals.kcal - 1)).toBeLessThan(0.25);
    }));
  });
  it('saves the chosen option for today', async () => {
    const { store } = renderWithData(<AlimentacaoPage />, { now: MON });
    const g = await screen.findByRole('group', { name: 'Opções de almoço' });
    await userEvent.click(within(g).getByRole('button', { name: /Opção 2/ }));
    await waitFor(async () => expect((await store.get<DayRecord>('days/2027-01-04'))?.mealChoice?.lunch).toBeTypeOf('number'));
  });
});

describe('screens', () => {
  it('Hoje says to train at 14:40 and checks it off', async () => {
    const { store } = renderWithData(<HojePage />, { now: MON });
    const now = await screen.findByRole('region', { name: 'Agora' });
    expect(within(now).getByRole('heading')).toHaveTextContent('Treino: Push');
    await userEvent.click(within(now).getByRole('button', { name: 'Já fiz' }));
    await waitFor(async () => expect((await store.get<DayRecord>('days/2027-01-04'))?.training).toBe(true));
  });
  it('Mente updates a book page and writes the journal', async () => {
    const { store } = renderWithData(<MentePage />, { now: MON });
    await userEvent.click(await screen.findByRole('button', { name: /Livros/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Li 5 páginas' }));
    await waitFor(async () => expect((await store.get<Book>('books/meditacoes'))?.page).toBe(30));
    await userEvent.click(screen.getByRole('button', { name: /Diário/ }));
    await userEvent.type(screen.getByLabelText('Texto do diário'), 'Primeiro dia.');
    await waitFor(async () => expect((await store.get<{ text: string }>('journal/2027-01-04'))?.text).toBe('Primeiro dia.'), { timeout: 3000 });
  });
  it('guides a first meditation line by line', async () => {
    renderWithData(<MentePage />, { now: MON });
    await userEvent.click(await screen.findByRole('button', { name: /Primeira vez/ }));
    expect(screen.getByText(/Sente de um jeito confortável/)).toBeInTheDocument();
    expect(screen.getByRole('timer', { name: 'Tempo restante' })).toHaveTextContent('03:00');
  });
  it('sessions are in order and end on time; every book has its spine photo', () => {
    for (const s of SESSIONS) {
      expect(s.lines[0].at).toBe(0);
      s.lines.slice(1).forEach((l, i) => expect(l.at - s.lines[i].at).toBeGreaterThanOrEqual(8));
      expect(s.lines.at(-1)!.at).toBeLessThan(s.minutes * 60);
    }
    for (const b of BOOKS) expect(existsSync(`public/livros/${b.id}.webp`), b.id).toBe(true);
  });
  it('the shelf merges saved pages over the starting list', () => {
    const s = shelf({ meditacoes: { id: 'meditacoes', page: 40 } as Book });
    expect(s.find((b) => b.id === 'meditacoes')).toMatchObject({ title: 'Meditações', page: 40, status: 'lendo' });
    expect(s).toHaveLength(18);
  });
  it('Calendário shows another day', async () => {
    renderWithData(<CalendarioPage />, { now: MON });
    await userEvent.click(await screen.findByRole('button', { name: /Sexta, 8 jan/ }));
    expect(screen.getByText('Muay Thai')).toBeInTheDocument();
  });
  it('Trilha marks where you are', async () => {
    renderWithData(<TrilhaPage />, { now: MON });
    expect(await screen.findByText('Você está aqui')).toBeInTheDocument();
  });
});
