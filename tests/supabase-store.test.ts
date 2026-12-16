import { describe, expect, it } from 'vitest';
import { createSupabaseStore, type DocsClient } from '@/lib/store/supabase';

type Row = { user_id: string; path: string; data: unknown };

/** In-memory stand-in for the parts of supabase-js the store uses. Records every call. */
function fakeClient(rows: Row[] = [], fail = false) {
  const calls: string[] = [];
  const err = fail ? { message: 'offline' } : null;
  const client: DocsClient = {
    from(table) {
      calls.push(`from ${table}`);
      return {
        select(cols) {
          calls.push(`select ${cols}`);
          return {
            eq(col, val) {
              calls.push(`eq ${col} ${val}`);
              return {
                maybeSingle: async () => ({ data: fail ? null : rows.find((r) => r.path === val) ?? null, error: err }),
              };
            },
            like: async (col, pat) => {
              calls.push(`like ${col} ${pat}`);
              const pre = pat.slice(0, -1);
              return { data: fail ? null : rows.filter((r) => r.path.startsWith(pre)), error: err };
            },
          };
        },
        upsert: async (row, opts) => {
          calls.push(`upsert ${JSON.stringify(row)} ${opts?.onConflict}`);
          if (!fail) rows = [...rows.filter((r) => r.path !== row.path), row];
          return { error: err };
        },
        delete() {
          return {
            eq: async (col, val) => {
              calls.push(`delete ${col} ${val}`);
              rows = rows.filter((r) => r.path !== val);
              return { error: err };
            },
          };
        },
      };
    },
  };
  return { client, calls, rows: () => rows };
}

describe('supabase store', () => {
  it('maps set to an upsert of {path, data} keyed on user and path', async () => {
    const f = fakeClient();
    await createSupabaseStore(f.client, 'u1').set('cards/x', { con: 'Closures' });
    expect(f.calls).toContain('upsert {"user_id":"u1","path":"cards/x","data":{"con":"Closures"}} user_id,path');
  });

  it('maps list to path like collection/% and returns ids', async () => {
    const f = fakeClient([
      { user_id: 'u1', path: 'cards/x', data: { con: 'A' } },
      { user_id: 'u1', path: 'cards/y', data: { con: 'B' } },
      { user_id: 'u1', path: 'courses/z', data: {} },
    ]);
    const cards = await createSupabaseStore(f.client, 'u1').list<{ con: string }>('cards');
    expect(f.calls).toContain('like path cards/%');
    expect(cards).toEqual([{ con: 'A', id: 'x' }, { con: 'B', id: 'y' }]);
  });

  it('get returns the data or null, del deletes by path', async () => {
    const f = fakeClient([{ user_id: 'u1', path: 'settings/main', data: { uni: true } }]);
    const s = createSupabaseStore(f.client, 'u1');
    expect(await s.get('settings/main')).toEqual({ uni: true });
    expect(await s.get('roadmap/main')).toBeNull();
    await s.del('settings/main');
    expect(f.calls).toContain('delete path settings/main');
    expect(f.rows()).toEqual([]);
  });

  it('turns a client error into a thrown Error with its message', async () => {
    const s = createSupabaseStore(fakeClient([], true).client, 'u1');
    await expect(s.set('cards/x', {})).rejects.toThrow('offline');
    await expect(s.list('cards')).rejects.toThrow('offline');
    await expect(s.get('cards/x')).rejects.toThrow('offline');
  });
});
