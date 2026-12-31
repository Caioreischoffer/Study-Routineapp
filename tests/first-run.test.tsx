import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EstudosPage from '@/app/estudos/page';
import { createLocalStore } from '@/lib/store/local';
import type { Course } from '@/lib/types';
import { MemoryStorage } from './helpers/memory-storage';
import { renderWithData } from './helpers/render';

describe('first run', () => {
  it('a brand-new app gets the plan courses, so today shows the CS50P lesson with its link', async () => {
    const { store } = renderWithData(<EstudosPage />, { now: new Date(2026, 11, 15, 9, 10) });
    const card = await screen.findByRole('article', { name: /Semana 0 · Funções e variáveis/ });
    expect(card.querySelector('a[target=_blank]')?.getAttribute('href')).toBe('https://cs50.harvard.edu/python/2022/weeks/0/');
    await waitFor(async () => expect((await store.get<Course>('courses/cs50p'))?.aulas.length).toBeGreaterThan(0));
  });

  it('does not re-add courses for someone who already has settings saved', async () => {
    const store = createLocalStore(new MemoryStorage());
    await store.set('settings/main', { uni: false });
    renderWithData(<EstudosPage />, { store, now: new Date(2026, 11, 15, 9, 10) });
    await screen.findByRole('heading', { name: 'O que estudar hoje' });
    expect(await store.list('courses')).toEqual([]);
  });
});
