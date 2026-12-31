import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AlimentacaoPage from '@/app/alimentacao/page';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/alimentacao' }));

describe('Alimentação', () => {
  beforeEach(() => localStorage.clear());

  it('shows today’s (Wednesday) meals with their foods', async () => {
    renderWithData(<AlimentacaoPage />);
    const meals = await screen.findByRole('region', { name: /Refeições de quarta/i });
    const lunch = within(meals).getByRole('group', { name: /Almoço/ });
    expect(within(lunch).getByText(/Sobrecoxa de frango/)).toBeInTheDocument();
    expect(within(lunch).getByText(/Feijão carioca/)).toBeInTheDocument();
    expect(within(lunch).getAllByRole('button', { name: /^Opção \d/ })).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Qua', pressed: true })).toBeInTheDocument();
  });

  it('checking Almoço saves it for today', async () => {
    const { store } = renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByRole('checkbox', { name: /Almoço 12:30/ }));
    await waitFor(async () => expect((await store.get<{ meals: Record<string, boolean> }>('days/2026-12-16'))?.meals.lunch).toBe(true));
  });

  it('shows the day summary against the targets', async () => {
    renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByText(/Calorias e proteína/));
    expect(screen.getByRole('progressbar', { name: /Proteína/ })).toBeInTheDocument();
    expect(screen.getByText(/2600 kcal/)).toBeInTheDocument();
  });

  it('picks another day: Sunday has no pre-workout snack and no check-offs', async () => {
    renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Dom' }));
    const meals = screen.getByRole('region', { name: /Refeições de domingo/i });
    expect(within(meals).queryByRole('group', { name: /pré-treino/ })).toBeNull();
    expect(within(meals).getByRole('group', { name: /Jantar/ })).toBeInTheDocument();
    expect(within(meals).queryByRole('checkbox')).toBeNull();
  });

  it('lets you choose meals for another day, saved on that date', async () => {
    const { store } = renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sex' }));
    const lunch = screen.getByRole('group', { name: 'Opções de almoço' });
    await userEvent.click(within(lunch).getByRole('button', { name: /^Opção 2/ }));
    await waitFor(async () => expect((await store.get<{ mealChoice: Record<string, number> }>('days/2026-12-18'))?.mealChoice.lunch).toBeTypeOf('number'));
    await userEvent.click(screen.getByRole('button', { name: 'Seg' }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Opções de almoço' })).getByRole('button', { name: /^Opção 3/ }));
    await waitFor(async () => expect(await store.get('days/2026-12-21')).not.toBeNull()); // Monday passed: next Monday
  });

  it('has a shopping list with a total and checkable items', async () => {
    renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByText(/Lista de compras/));
    expect(screen.getByText(/Total \(estimativa\)/i)).toHaveTextContent(/R\$/);
    const eggs = screen.getByRole('checkbox', { name: /Ovo/ });
    await userEvent.click(eggs);
    expect(eggs).toBeChecked();
    expect(JSON.parse(localStorage.getItem('plano.alimentacao.compras') ?? '[]')).toContain('ovo');
  });

  it('has the prep and tips section', async () => {
    renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByText(/Preparo e dicas/));
    expect(screen.getByText(/Hidratação/)).toBeInTheDocument();
  });
});
