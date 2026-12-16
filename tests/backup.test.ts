import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exportBackup, parseBackup, restoreBackup } from '@/lib/store/backup';
import { createLocalStore } from '@/lib/store/local';
import { MemoryStorage } from './helpers/memory-storage';

const v2 = JSON.parse(readFileSync('tests/fixtures/backup-v2.json', 'utf8'));

describe('parseBackup', () => {
  it('accepts a v2 backup and fills missing fields', () => {
    const b = parseBackup(v2);
    expect(b.version).toBe(3);
    const c2 = b.cards.find((c) => c.id === 'c2')!;
    expect(c2.hist).toEqual([]);
    expect(c2.ease).toBe(2.5);
    expect(c2.reps).toBe(0);
    expect(c2.ivl).toBe(0);
    expect(b.courses[0].prat).toEqual([]);
    expect(b.weeks[0].planned).toBe(true);
    expect(b.days).toEqual([]);
  });
  it('rejects a file that is not a backup', () => {
    expect(() => parseBackup({ x: 1 })).toThrow('este arquivo não é um backup deste app');
    expect(() => parseBackup(null)).toThrow('este arquivo não é um backup deste app');
  });
});

describe('restore and export', () => {
  it('replaces cards and courses and keeps weeks by id', async () => {
    const s = createLocalStore(new MemoryStorage());
    await s.set('cards/old', { id: 'old', con: 'old' });
    await s.set('weeks/2026-12-07', { id: '2026-12-07', days: [], planned: true });
    await restoreBackup(s, parseBackup(v2));
    expect((await s.list('cards')).map((c) => c.id).sort()).toEqual(['c1', 'c2']);
    expect((await s.list('weeks')).map((w) => w.id).sort()).toEqual(['2026-12-07', '2026-12-14']);
    expect(await s.get('settings/main')).toEqual({ uni: false });
  });
  it('exports version 3 with everything stored', async () => {
    const s = createLocalStore(new MemoryStorage());
    await restoreBackup(s, parseBackup(v2));
    await s.set('days/2026-12-16', { date: '2026-12-16', variant: 'default', edits: {}, meals: {}, training: false, mobility: { am: false, pm: false } });
    const b = await exportBackup(s);
    expect(b.app).toBe('plano27');
    expect(b.version).toBe(3);
    expect(b.cards).toHaveLength(2);
    expect(b.days.map((d) => d.date)).toEqual(['2026-12-16']);
    expect(parseBackup(JSON.parse(JSON.stringify(b))).cards).toHaveLength(2);
  });
});
