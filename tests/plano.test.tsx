import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import AlimentacaoPage from '@/app/alimentacao/page';
import PlanoPage from '@/app/plano/page';
import TreinoPage from '@/app/treino/page';
import type { DayRecord } from '@/lib/store/types';
import type { Roadmap, Settings } from '@/lib/types';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/plano' }));

describe('Plano', () => {
  it('checks off roadmap goals and marks the current phase', async () => {
    const { store } = renderWithData(<PlanoPage />);
    const phase = await screen.findByRole('region', { name: /Base: Python, IA e hábito/ });
    expect(within(phase).getByText('Agora')).toBeInTheDocument();
    await userEvent.click(within(phase).getByRole('checkbox', { name: /30 cartões de revisão ativos/ }));
    await waitFor(async () => expect((await store.get<Roadmap>('roadmap/main'))?.done.p0g4).toBe(true));
  });
  it('changes the default lunch time', async () => {
    const { store } = renderWithData(<PlanoPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Configurações' }));
    fireEvent.change(within(screen.getByRole('region', { name: /Dia padrão/ })).getByLabelText('Almoço'), { target: { value: '13:00' } });
    await waitFor(async () => expect((await store.get<Settings>('settings/main'))?.defaults?.find((b) => b.key === 'lunch')?.start).toBe('13:00'));
  });
  it('exports a version 3 backup', async () => {
    let blob: Blob | null = null;
    const orig = URL.createObjectURL;
    URL.createObjectURL = (b: Blob) => { blob = b; return 'blob:x'; };
    renderWithData(<PlanoPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Backup' }));
    await userEvent.click(screen.getByRole('button', { name: 'Baixar backup' }));
    await waitFor(() => expect(blob).not.toBeNull());
    URL.createObjectURL = orig;
    expect(JSON.parse(await blob!.text())).toMatchObject({ app: 'plano27', version: 3 });
  });
  it('restores a v2 backup after confirming', async () => {
    const { store } = renderWithData(<PlanoPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Backup' }));
    const file = new File([readFileSync('tests/fixtures/backup-v2.json', 'utf8')], 'b.json', { type: 'application/json' });
    await userEvent.upload(screen.getByLabelText('Escolher arquivo de backup'), file);
    await userEvent.click(await screen.findByRole('button', { name: 'Substituir' }));
    expect(await screen.findByText(/Backup restaurado: 2 cartões/)).toBeInTheDocument();
    expect(await store.list('cards')).toHaveLength(2);
  });
});

describe('Treino (fase 1)', () => {
  it('shows today’s session and saves it as done', async () => {
    const { store } = renderWithData(<TreinoPage />);
    await userEvent.click(await screen.findByRole('checkbox', { name: /Concluir treino: Natação/ }));
    await waitFor(async () => expect((await store.get<DayRecord>('days/2026-12-16'))?.training).toBe(true));
  });
});

describe('Alimentação (fase 1)', () => {
  it('lists today’s meals and checks one off', async () => {
    const { store } = renderWithData(<AlimentacaoPage />);
    await userEvent.click(await screen.findByRole('checkbox', { name: /Café da manhã 07:45/ }));
    await waitFor(async () => expect((await store.get<DayRecord>('days/2026-12-16'))?.meals.breakfast).toBe(true));
  });
});
