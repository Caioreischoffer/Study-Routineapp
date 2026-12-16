import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StreakFire } from '@/components/StreakFire';
import { Nav } from '@/components/Nav';
import { Pill } from '@/components/ui/Pill';
import { useAppData } from '@/lib/app-data';
import { renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/estudos' }));

describe('UI kit', () => {
  it('renders a pill with text and tone', () => {
    render(<Pill tone="ok">Concluído</Pill>);
    const p = screen.getByText('Concluído');
    expect(p.className).toContain('bg-ok-bg');
  });
  it('labels the streak fire for screen readers', () => {
    render(<StreakFire area="study" count={12} lit />);
    expect(screen.getByLabelText('Sequência de estudos: 12 dias, hoje feito')).toBeInTheDocument();
  });
  it('can show a visible area name next to the fire', () => {
    render(<StreakFire area="food" count={2} lit={false} showLabel />);
    expect(screen.getByLabelText('Sequência de alimentação: 2 dias, hoje ainda não')).toHaveTextContent('Comida');
  });
  it('has six tabs and marks the current one', () => {
    render(<Nav dueCount={3} />);
    const links = screen.getAllByRole('link');
    expect(links.map((l) => l.textContent?.replace(/[^\p{L}]/gu, ''))).toEqual(['Rotina', 'Estudos', 'Treino', 'Alimentação', 'Revisão', 'Plano']);
    expect(screen.getByRole('link', { name: /Estudos/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Revisão/ })).toHaveTextContent('3');
  });
});

function Probe({ onReady }: { onReady: (d: ReturnType<typeof useAppData>) => void }) {
  const d = useAppData();
  if (d.ready) onReady(d);
  return <p>{d.ready ? `cards ${d.cards.length}` : 'loading'}</p>;
}

describe('app data', () => {
  it('confirm resolves false on Cancelar and true on the red button', async () => {
    let data!: ReturnType<typeof useAppData>;
    renderWithData(<Probe onReady={(d) => (data = d)} />);
    await screen.findByText('cards 0');
    let r: Promise<boolean>;
    act(() => { r = data.confirm({ title: 'Apagar cartão?', body: 'x' }); });
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }));
    await expect(r!).resolves.toBe(false);
    act(() => { r = data.confirm({ title: 'Apagar cartão?', body: 'x', yes: 'Apagar' }); });
    await userEvent.click(await screen.findByRole('button', { name: 'Apagar' }));
    await expect(r!).resolves.toBe(true);
  });
  it('saves a card to the store', async () => {
    let data!: ReturnType<typeof useAppData>;
    const { store } = renderWithData(<Probe onReady={(d) => (data = d)} />);
    await screen.findByText('cards 0');
    act(() => data.saveCard({ id: 'a', con: 'x', top: '', pts: ['p'], due: '2026-12-17', ivl: 0, ease: 2.5, reps: 0, hist: [], created: '2026-12-16' }));
    await screen.findByText('cards 1');
    await waitFor(async () => expect(await store.get('cards/a')).not.toBeNull());
  });
  it('shows an error toast when saving fails', async () => {
    const store = { get: async (p: string) => (p === 'settings/main' ? { uni: false } : null) as never, list: async () => [], del: async () => {}, set: async () => { throw new Error('sem rede'); } };
    let data!: ReturnType<typeof useAppData>;
    renderWithData(<Probe onReady={(d) => (data = d)} />, { store });
    await screen.findByText('cards 0');
    act(() => data.saveSettings({ uni: true }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui salvar: sem rede');
  });
  it('shows an error toast when a stored document is unreadable', async () => {
    const store = Object.assign({ get: async () => null, list: async () => [], del: async () => {}, set: async () => {} }, { errors: ['cards/bad'] });
    renderWithData(<Probe onReady={() => {}} />, { store });
    expect(await screen.findByRole('alert')).toHaveTextContent('1 item salvo não pôde ser lido');
  });
});
