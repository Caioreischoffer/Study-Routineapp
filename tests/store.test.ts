import { describe, expect, it } from 'vitest';
import { createLocalStore } from '@/lib/store/local';
import { MemoryStorage } from './helpers/memory-storage';

describe('local store', () => {
  it('round-trips documents', async () => {
    const s = createLocalStore(new MemoryStorage());
    await s.set('cards/a', { con: 'x' });
    await s.set('cards/b', { con: 'y' });
    await s.set('courses/z', { name: 'z' });
    expect(await s.get('cards/a')).toEqual({ con: 'x' });
    expect(await s.get('cards/none')).toBeNull();
    expect((await s.list<{ con: string }>('cards')).map((c) => c.id).sort()).toEqual(['a', 'b']);
    await s.del('cards/a');
    expect((await s.list('cards')).map((c) => c.id)).toEqual(['b']);
  });
  it('skips unreadable values and reports them', async () => {
    const mem = new MemoryStorage();
    const s = createLocalStore(mem);
    await s.set('cards/ok', { con: 'ok' });
    mem.setItem('plano27v3:cards/bad', '{bad');
    const list = await s.list('cards');
    expect(list.map((c) => c.id)).toEqual(['ok']);
    expect(s.errors).toContain('cards/bad');
    expect(await s.get('cards/bad')).toBeNull();
  });
  it('turns a full storage into a readable error', async () => {
    const mem = new MemoryStorage();
    mem.setItem = () => { throw new DOMException('quota', 'QuotaExceededError'); };
    await expect(createLocalStore(mem).set('cards/a', {})).rejects.toThrow('o armazenamento do navegador está cheio ou bloqueado');
  });
});
