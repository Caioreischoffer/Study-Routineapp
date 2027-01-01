import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RotinaPage from '@/app/rotina/page';
import type { DayRecord } from '@/lib/store/types';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/rotina' }));

describe('Rotina', () => {
  it('shows what is happening now', async () => {
    renderWithData(<RotinaPage />);
    const now = await screen.findByRole('region', { name: 'Agora' });
    expect(within(now).getByRole('heading', { name: /Estudo/ })).toBeInTheDocument();
    expect(within(now).getByRole('link', { name: 'Começar' })).toHaveAttribute('href', '/estudos');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dia 350 de 365');
    expect(screen.getByText('Quarta, 16 de dezembro')).toBeInTheDocument();
  });

  it('checks a meal, saves it for today and moves the chart', async () => {
    const { store } = renderWithData(<RotinaPage />);
    await userEvent.click(await screen.findByRole('checkbox', { name: /Almoço 12:30/ }));
    await waitFor(async () => expect((await store.get<{ meals: Record<string, boolean> }>('days/2026-12-16'))?.meals.lunch).toBe(true));
    expect(screen.getByRole('img', { name: /^1 de \d+ tarefas feitas hoje/ })).toBeInTheDocument();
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
    expect(screen.getByRole('checkbox', { name: /Almoço 13:00/ })).toBeInTheDocument();
  });

  it('understands a sentence, saves it and undoes it', async () => {
    const { store } = renderWithData(<RotinaPage />);
    const day = () => store.get<DayRecord>('days/2026-12-16');
    await userEvent.type(await screen.findByLabelText('Conte qualquer coisa do seu dia'), 'almocei, bebi 500 ml, dentista às 15h');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    await waitFor(async () => expect(await day()).toMatchObject({ meals: { lunch: true }, water: 500, extras: [{ t: 'Dentista', at: '15:00' }] }));
    expect(screen.getByRole('checkbox', { name: 'Dentista 15:00' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    await waitFor(async () => expect((await day())?.water).toBeUndefined());
  });

  it('adds water with one tap', async () => {
    const { store } = renderWithData(<RotinaPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mais 300 ml de água' }));
    await waitFor(async () => expect((await store.get<DayRecord>('days/2026-12-16'))?.water).toBe(300));
  });

  it('shows the next three pending missions and promotes another after checking one', async () => {
    renderWithData(<RotinaPage />, { now: new Date(2027, 0, 4, 14, 45) });
    const missions = within(await screen.findByRole('region', { name: 'Missões do dia' }));
    expect(missions.getAllByRole('listitem')).toHaveLength(3);
    expect(missions.queryByText('Jantar')).toBeNull();
    await userEvent.click(missions.getByRole('checkbox', { name: /Missão: Treino/ }));
    expect(await missions.findByText('Jantar')).toBeInTheDocument();
    expect(missions.getAllByRole('listitem')).toHaveLength(3);
  });

  it('offers five minutes of focus and a separate completion action when behind', async () => {
    renderWithData(<RotinaPage />, { now: new Date(2027, 0, 4, 16, 30) });
    const now = within(await screen.findByRole('region', { name: 'Agora' }));
    await userEvent.click(now.getByRole('button', { name: 'Começar 5 min' }));
    expect(screen.getByRole('timer')).toHaveTextContent(/0[45]:/);
    await userEvent.click(screen.getByRole('button', { name: 'Parar' }));
    await userEvent.click(now.getByRole('button', { name: 'Já fiz' }));
    expect(await now.findByText(/✓ Feito/)).toBeInTheDocument();
  });
});
