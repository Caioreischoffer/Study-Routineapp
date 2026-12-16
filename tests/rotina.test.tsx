import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RotinaPage from '@/app/rotina/page';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/rotina' }));

describe('Rotina', () => {
  it('shows what is happening now', async () => {
    renderWithData(<RotinaPage />);
    expect(await screen.findByText(/Agora: Estudo/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quarta, 16 de dezembro');
  });

  it('lists today’s study tasks and lights the fire when all are done', async () => {
    renderWithData(<RotinaPage />);
    const study = await screen.findByRole('region', { name: /Rotina de Estudos/ });
    expect(within(study).getByText('0/4')).toBeInTheDocument();
    for (const box of within(study).getAllByRole('checkbox')) await userEvent.click(box);
    expect(within(study).getByText('4/4')).toBeInTheDocument();
    expect(screen.getByLabelText(/Sequência de estudos: 1 dia, hoje feito/)).toBeInTheDocument();
  });

  it('checks a meal and saves it for today', async () => {
    const { store } = renderWithData(<RotinaPage />);
    const meals = await screen.findByRole('region', { name: /Refeições/ });
    const lunch = within(meals).getByRole('checkbox', { name: /Almoço 12:30/ });
    await userEvent.click(lunch);
    await waitFor(async () => expect((await store.get<{ meals: Record<string, boolean> }>('days/2026-12-16'))?.meals.lunch).toBe(true));
  });

  it('switches today to morning training', async () => {
    renderWithData(<RotinaPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mudar o dia' }));
    await userEvent.click(screen.getByRole('radio', { name: /Treino de manhã/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ver dia inteiro' }));
    const timeline = screen.getByRole('list', { name: 'Linha do dia' });
    expect(within(timeline).getByText(/Treino: Natação/).closest('li')).toHaveTextContent('07:30');
  });

  it('edits a time for today only and offers to undo it', async () => {
    renderWithData(<RotinaPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mudar o dia' }));
    const lunch = screen.getByLabelText('Almoço');

    fireEvent.change(lunch, { target: { value: '13:00' } }); // time pickers deliver a full value
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(await screen.findByRole('button', { name: 'Voltar ao padrão' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /Refeições/ })).getByRole('checkbox', { name: /Almoço 13:00/ })).toBeInTheDocument();
  });
});
