import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useAppData, type AppData } from '@/lib/app-data';
import { createLocalStore } from '@/lib/store/local';
import { adoptLocal, createSyncedStore } from '@/lib/store/synced';
import { emptyDay, type DayRecord, type Store } from '@/lib/store/types';
import { MemoryStorage } from './helpers/memory-storage';
import { renderWithData } from './helpers/render';

const DAY = '2027-01-04';
const PATH = `days/${DAY}`;
const saved = (): DayRecord => ({ ...emptyDay(DAY), training: true, meals: { breakfast: true, lunch: true } });

/** A server that can be switched off. */
function server(docs: Record<string, unknown> = {}) {
  const inner = createLocalStore(new MemoryStorage(), '');
  const net = { on: true };
  const guard = <A extends unknown[], R>(f: (...a: A) => Promise<R>) => async (...a: A) => { if (!net.on) throw new Error('offline'); return f(...a); };
  const store = { get: guard(inner.get), set: guard(inner.set), del: guard(inner.del), list: guard(inner.list) } as Store;
  return { net, store, inner, seed: () => Promise.all(Object.entries(docs).map(([p, d]) => inner.set(p, d))) };
}

describe('synced store', () => {
  it('keeps a change made offline and sends it when the connection is back', async () => {
    const s = server(); const disk = new MemoryStorage();
    s.net.on = false;
    const a = createSyncedStore(s.store, disk, 'u');
    await a.set(PATH, saved());
    await a.flush();
    expect(await s.inner.get(PATH)).toBeNull();
    s.net.on = true;
    const reopened = createSyncedStore(s.store, disk, 'u');
    expect((await reopened.list<DayRecord>('days'))[0].training).toBe(true);
    expect((await s.inner.get<DayRecord>(PATH))?.training).toBe(true);
  });
  it('opens offline with the last copy', async () => {
    const s = server({ [PATH]: saved() }); await s.seed(); const disk = new MemoryStorage();
    await createSyncedStore(s.store, disk, 'u').list('days');
    s.net.on = false;
    expect((await createSyncedStore(s.store, disk, 'u').list<DayRecord>('days'))[0].meals.lunch).toBe(true);
  });
  it('says it failed, instead of "empty", when offline with no copy', async () => {
    const s = server(); s.net.on = false;
    await expect(createSyncedStore(s.store, new MemoryStorage(), 'u').list('days')).rejects.toThrow('offline');
  });
  it('drops what was deleted on another device', async () => {
    const s = server({ [PATH]: saved() }); await s.seed();
    const a = createSyncedStore(s.store, new MemoryStorage(), 'u');
    expect(await a.list('days')).toHaveLength(1);
    await s.inner.del(PATH);
    expect(await a.list('days')).toHaveLength(0);
  });
  it('sends the newest value when it changes during a send', async () => {
    const s = server(); const a = createSyncedStore(s.store, new MemoryStorage(), 'u');
    for (const page of [1, 2, 3]) await a.set('books/x', { page });
    await a.flush(); await a.flush();
    expect(await s.inner.get('books/x')).toEqual({ page: 3 });
  });
  it('first sign-in adds only what the account does not have', async () => {
    const s = server({ [PATH]: saved() }); await s.seed();
    const mine = createLocalStore(new MemoryStorage());
    await mine.set(PATH, emptyDay(DAY));
    await mine.set('books/kobe', { page: 3 });
    const a = createSyncedStore(s.store, new MemoryStorage(), 'u');
    await adoptLocal(mine, a); await a.flush();
    expect((await s.inner.get<DayRecord>(PATH))?.training).toBe(true);
    expect(await s.inner.get('books/kobe')).toEqual({ page: 3 });
  });
});

describe('opening the app with the server down', () => {
  it('shows a retry instead of an empty day, and one check keeps the rest of the day', async () => {
    const s = server({ [PATH]: saved(), 'settings/main': { uni: false } }); await s.seed(); s.net.on = false;
    let d!: AppData;
    const Probe = () => { d = useAppData(); return <p>{d.ready ? 'pronto' : 'carregando'}</p>; };
    renderWithData(<Probe />, { store: createSyncedStore(s.store, new MemoryStorage(), 'u'), now: new Date(2027, 0, 4, 20) });
    expect(await screen.findByText('Não consegui carregar seus dados')).toBeInTheDocument();
    expect(screen.queryByText('pronto')).toBeNull();
    s.net.on = true;
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await screen.findByText('pronto');
    act(() => { const r = d.day(DAY); d.saveDay({ ...r, meals: { ...r.meals, dinner: true } }); });
    await waitFor(async () => expect(await s.inner.get(PATH)).toMatchObject({ training: true, meals: { breakfast: true, lunch: true, dinner: true } }));
  });
});
