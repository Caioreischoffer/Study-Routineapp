import type { Store } from './types';

type Res<T> = PromiseLike<{ data: T | null; error: { message: string } | null }>;
type Row = { path: string; data: unknown };

/** The slice of supabase-js the store uses, so tests can pass a fake. A real `SupabaseClient` fits it. */
export interface DocsClient {
  from(table: 'docs'): {
    select(cols: string): {
      eq(col: 'path', val: string): { maybeSingle(): Res<Row> };
      like(col: 'path', pattern: string): Res<Row[]>;
    };
    upsert(row: { user_id: string; path: string; data: unknown }, opts?: { onConflict?: string }): PromiseLike<{ error: { message: string } | null }>;
    delete(): { eq(col: 'path', val: string): PromiseLike<{ error: { message: string } | null }> };
  };
}

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

/** Store over the `docs` table (one row per document path). Row-level security limits rows to the signed-in user. */
export function createSupabaseStore(client: DocsClient, userId: string): Store {
  const docs = () => client.from('docs');
  return {
    async get<T>(path: string) {
      const { data, error } = await docs().select('path, data').eq('path', path).maybeSingle();
      check(error);
      return (data?.data as T) ?? null;
    },
    async set(path, data) {
      const { error } = await docs().upsert({ user_id: userId, path, data }, { onConflict: 'user_id,path' });
      check(error);
    },
    async del(path) {
      const { error } = await docs().delete().eq('path', path);
      check(error);
    },
    async list<T>(collection: string) {
      const { data, error } = await docs().select('path, data').like('path', `${collection}/%`);
      check(error);
      return (data ?? []).map((r) => ({ ...(r.data as T), id: r.path.slice(collection.length + 1) }));
    },
  };
}
