import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RevisaoPage from '@/app/revisao/page';
import { createLocalStore } from '@/lib/store/local';
import type { Card } from '@/lib/types';
import { MemoryStorage } from './helpers/memory-storage';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/revisao' }));

const card: Card = { id: 'c1', con: 'list comprehension', top: 'CS50P', pts: ['cria lista numa linha'], due: '2026-12-16', ivl: 0, ease: 2.5, reps: 0, hist: [], created: '2026-12-15' };

describe('Revisão', () => {
  it('answers, checks and rates a due card', async () => {
    const store = createLocalStore(new MemoryStorage());
    await store.set('cards/c1', card);
    renderWithData(<RevisaoPage />, { store });
    await userEvent.click(await screen.findByText(/Escrever resposta/));
    await userEvent.type(await screen.findByLabelText('Sua resposta'), 'uma lista em uma linha');
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }));
    expect(screen.getByText('cria lista numa linha')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Bom/ }));
    await waitFor(async () => {
      const c = await store.get<Card>('cards/c1');
      expect(c?.due).toBe('2026-12-19');
      expect(c?.hist[0]).toMatchObject({ d: '2026-12-16', r: 3, a: 'uma lista em uma linha' });
    });
    expect(await screen.findByText('Nada para revisar hoje.')).toBeInTheDocument();
  });
  it('flips without writing and uses the same interval', async () => {
    const store = createLocalStore(new MemoryStorage());
    await store.set('cards/c1', card);
    renderWithData(<RevisaoPage />, { store });
    expect(screen.queryByRole('button', { name: /Fácil/ })).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: 'Conferir' }));
    await userEvent.click(screen.getByRole('button', { name: 'Fácil 5 dias' }));
    await waitFor(async () => expect(await store.get<Card>('cards/c1')).toMatchObject({
      due: '2026-12-21', hist: [{ r: 4, a: '' }], pts: card.pts,
    }));
  });
  it('deletes a card after confirming', async () => {
    const store = createLocalStore(new MemoryStorage());
    await store.set('cards/c1', card);
    renderWithData(<RevisaoPage />, { store });
    await userEvent.click(await screen.findByRole('button', { name: 'Apagar list comprehension' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apagar' }));
    await waitFor(async () => expect(await store.list('cards')).toHaveLength(0));
  });
});
