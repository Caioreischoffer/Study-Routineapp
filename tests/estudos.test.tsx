import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EstudosPage from '@/app/estudos/page';
import TrilhaPage from '@/app/estudos/trilha/page';
import CursosPage from '@/app/estudos/cursos/page';
import SemanaPage from '@/app/estudos/semana/page';
import { FocusTimer } from '@/components/estudos/FocusTimer';
import { templateWeek } from '@/lib/week';
import { useToday } from '@/lib/use-today';
import { isDone } from '@/lib/habits';
import { seedCourses } from '@/content';
import { createLocalStore } from '@/lib/store/local';
import type { Course, Week } from '@/lib/types';
import { MemoryStorage } from './helpers/memory-storage';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/estudos' }));

/** Tuesday: CS50P day. */
const TUE = new Date(2026, 11, 15, 9, 10);
async function seeded() {
  const store = createLocalStore(new MemoryStorage());
  for (const c of seedCourses()) await store.set(`courses/${c.id}`, c);
  return store;
}

describe('seedCourses', () => {
  it('fills CS50P lessons and problem sets from the content', () => {
    const cs = seedCourses().find((c) => c.id === 'cs50p')!;
    expect(cs.source).toBe('content');
    expect(cs.aulas).toHaveLength(10);
    expect(cs.prat[0].t).toMatch(/^Problem Set 0/);
  });
});

describe('Estudos · hoje', () => {
  it('shows the lesson with its link and guide', async () => {
    renderWithData(<EstudosPage />, { store: await seeded(), now: TUE });
    const card = await screen.findByRole('article', { name: /Semana 0 · Funções e variáveis/ });
    const link = within(card).getByRole('link', { name: /Abrir aula/ });
    expect(link).toHaveAttribute('href', 'https://cs50.harvard.edu/python/2022/weeks/0/');
    expect(link).toHaveAttribute('target', '_blank');
    for (const h of ['O que fazer', 'Preste atenção em', 'Exemplo']) expect(within(card).getByRole('heading', { name: h })).toBeInTheDocument();
  });
  it('marks the lesson done in the course when the task is completed', async () => {
    const store = await seeded();
    renderWithData(<EstudosPage />, { store, now: TUE });
    const card = await screen.findByRole('article', { name: /Semana 0 · Funções e variáveis/ });
    await userEvent.click(within(card).getByRole('button', { name: 'Concluir' }));
    await waitFor(async () => expect((await store.get<Course>('courses/cs50p'))?.aulas[0].done).toBe(true));
  });
  it('creates a flashcard from a study card with the course as topic', async () => {
    const store = await seeded();
    renderWithData(<EstudosPage />, { store, now: TUE });
    const card = await screen.findByRole('article', { name: /Semana 0 · Funções e variáveis/ });
    await userEvent.click(within(card).getByRole('button', { name: 'Criar cartão' }));
    expect(screen.getByLabelText('Tópico ou curso')).toHaveValue('CS50P');
    await userEvent.type(screen.getByLabelText('Conceito'), 'f-string');
    await userEvent.type(screen.getByLabelText('Pontos principais, um por linha'), 'f"{x}" coloca x no texto');
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }));
    await waitFor(async () => expect((await store.list('cards')).length).toBe(1));
  });
  it('logs focus minutes on the task', async () => {
    const store = await seeded();
    renderWithData(<EstudosPage />, { store, now: TUE });
    const card = await screen.findByRole('article', { name: /Semana 0 · Funções e variáveis/ });
    fireEvent.click(within(card).getByRole('button', { name: /Registrar 25 min/ }));
    await waitFor(async () => {
      const w = await store.get<Week>('weeks/2026-12-14');
      expect(w?.days[1].tasks.find((t) => t.q === 'aulas')?.minutes).toBe(25);
    });
  });
});

describe('Rei dos Sites', () => {
  const now = new Date(2027, 0, 4, 9, 0);
  async function lessonStore() {
    const store = await seeded();
    const course = (await store.get<Course>('courses/rds-web'))!;
    course.aulas = Array.from({ length: 65 }, (_, i) => ({
      t: i === 11 ? 'HTML/CSS/JS: Aula 12 - Importando biblioteca: exemplo' : (i < 11 ? 'Início' : 'Projetos') + ': Aula ' + (i + 1),
      done: i < 11,
    }));
    await store.set('courses/rds-web', course);
    return store;
  }
  it('separates the module on the first colon without editing the saved task', async () => {
    const store = await lessonStore();
    renderWithData(<EstudosPage />, { store, now });
    const current = await screen.findByRole('article', { name: 'Aula 12 - Importando biblioteca: exemplo' });
    expect(current).toHaveAttribute('data-featured', 'true');
    expect(within(current).getByText('HTML/CSS/JS')).toBeInTheDocument();
    expect(screen.getByText('Passo 1 de 3')).toBeInTheDocument();
    expect(screen.getByText('Nada para revisar hoje')).toBeInTheDocument();
    expect((await store.get<Course>('courses/rds-web'))?.aulas[11].done).toBe(false);
  });
  it('skips an empty review without saving it and restores the task when a card is due', async () => {
    const store = await lessonStore();
    const week = templateWeek('2027-01-04', false);
    week.days[0].tasks.slice(1).forEach(task => { task.done = true; });
    await store.set('weeks/2027-01-04', week);
    function Status() {
      const t = useToday();
      const essential = t.schedule.filter(b => b.kind === 'study').every(b => isDone(b, t.rec, t.studyTasks));
      return <button onClick={() => t.saveCard({
        id: 'due', con: 'HTML', pts: ['tags'], top: 'Web', created: '2027-01-03',
        due: t.today, reps: 0, ease: 2.5, ivl: 0, hist: [],
      })}>{String(essential)} / {String(t.streaks.study.todayDone)}</button>;
    }
    renderWithData(<><EstudosPage /><Status /></>, { store, now });
    const row = await screen.findByRole('article', { name: 'Nada para revisar hoje' });
    expect(row).toHaveAttribute('data-done', 'true');
    expect(row).not.toHaveTextContent('15 min');
    expect(within(row).queryByRole('button')).toBeNull();
    expect(screen.getByText('180 de 180 min')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'true / true' }));
    expect(await screen.findByText('180 de 195 min')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'false / false' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Revisar cartões' })).toHaveAttribute('data-done', 'false');
    expect(await store.get('weeks/2027-01-04')).toEqual(week);
  });
  it('opens just the current module and retains original lesson indices', async () => {
    const store = await lessonStore();
    renderWithData(<TrilhaPage />, { store, now });
    const list = await screen.findByRole('list', { name: 'HTML/CSS/JS' });
    expect(document.querySelectorAll('details[open]')).toHaveLength(1);
    await userEvent.click(within(list).getByRole('button', { name: /Aula 12/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Marcar como vista' }));
    await waitFor(async () => expect((await store.get<Course>('courses/rds-web'))?.aulas[11].done).toBe(true));
  });
});

describe('FocusTimer', () => {
  afterEach(() => vi.useRealTimers());
  it('calls onComplete with the minutes when the time is up', () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(<FocusTimer onComplete={done} />);
    fireEvent.click(screen.getByRole('button', { name: '25 min' }));
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
    act(() => { vi.advanceTimersByTime(25 * 60 * 1000 + 1000); });
    expect(done).toHaveBeenCalledWith(25);
    expect(screen.getByRole('timer')).toHaveTextContent('00:00');
  });
});

describe('Estudos · cursos', () => {
  it('adds the plan courses, creates and deletes a course', async () => {
    const { store } = renderWithData(<CursosPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar cursos do plano' }));
    await waitFor(async () => expect((await store.list('courses')).length).toBe(4));
    await userEvent.click(screen.getByRole('button', { name: 'Novo curso' }));
    await userEvent.type(screen.getByLabelText('Nome'), 'Git na prática');
    await userEvent.type(screen.getByLabelText('Aulas, uma por linha (opcional)'), 'Commits{enter}Branches');
    await userEvent.click(screen.getByRole('button', { name: 'Criar curso' }));
    await waitFor(async () => expect((await store.list<Course>('courses')).find((c) => c.name === 'Git na prática')?.aulas).toHaveLength(2));
    await userEvent.click(screen.getByRole('button', { name: 'Apagar Git na prática' }));
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Apagar' }));
    await waitFor(async () => expect((await store.list('courses')).length).toBe(4));
  });
});

describe('Estudos · semana', () => {
  it('says when a past week has nothing recorded', async () => {
    renderWithData(<SemanaPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Semana anterior' }));
    expect(screen.getByText(/Nada foi registrado nesta semana/)).toBeInTheDocument();
  });
  it('plans next week with a day off', async () => {
    const { store } = renderWithData(<SemanaPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Planejar semana' }));
    await userEvent.type(screen.getByLabelText('Foco da próxima semana'), 'Terminar semana 1');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Sábado' }));
    await userEvent.click(screen.getByRole('button', { name: 'Criar próxima semana' }));
    await waitFor(async () => {
      const w = await store.get<Week>('weeks/2026-12-21');
      expect(w?.focus).toBe('Terminar semana 1');
      expect(w?.days[5].off).toBe(true);
      expect(w?.days[5].tasks).toHaveLength(0);
    });
  });
});
