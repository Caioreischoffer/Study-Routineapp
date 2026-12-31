import { createLocalStore } from './local';
import type { Store } from './types';

export type SyncStatus = { online: boolean; pending: number };
export type SyncedStore = Store & { errors: string[]; flush(): Promise<void>; onStatus(cb: (s: SyncStatus) => void): () => void };

type Pending = Record<string, { v: number; del?: boolean }>;

const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T> =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('sem resposta do servidor')), ms);
    p.then((x) => { clearTimeout(t); resolve(x); }, (e) => { clearTimeout(t); reject(e); });
  });

/**
 * Saves on this device first, then syncs. Reads prefer the server but never lose unsent changes.
 * When the server can't be reached, reads use the last copy kept here; if there is none, they throw,
 * so an unreachable server is never mistaken for "no data".
 */
export function createSyncedStore(remote: Store, storage: Storage, userId: string, timeoutMs = 8000): SyncedStore {
  const prefix = `plano27sync:${userId}:`;
  const cache = createLocalStore(storage, `${prefix}doc:`);
  const PENDING = `${prefix}pending`;
  const SEEN = `${prefix}seen:`;
  const subs = new Set<(s: SyncStatus) => void>();
  let online = true;
  let flushing: Promise<void> | null = null;

  const readPending = (): Pending => {
    try {
      return JSON.parse(storage.getItem(PENDING) ?? '{}') as Pending;
    } catch {
      return {};
    }
  };
  const writePending = (p: Pending) => storage.setItem(PENDING, JSON.stringify(p));
  const emit = () => {
    const s = { online, pending: Object.keys(readPending()).length };
    subs.forEach((f) => f(s));
  };
  const setOnline = (v: boolean) => { online = v; emit(); };
  const mark = (path: string, del?: boolean) => {
    const p = readPending();
    p[path] = { v: (p[path]?.v ?? 0) + 1, ...(del ? { del } : {}) };
    writePending(p);
    emit();
  };

  async function drain() {
    for (let guard = 0; guard < 500; guard++) {
      const next = Object.entries(readPending())[0];
      if (!next) return setOnline(true);
      const [path, { v, del }] = next;
      const data = del ? null : await cache.get(path);
      try {
        await withTimeout(data == null ? remote.del(path) : remote.set(path, data), timeoutMs);
      } catch {
        return setOnline(false);
      }
      const p = readPending();
      if (p[path]?.v === v) delete p[path]; // changed again meanwhile: send the newer value next round
      writePending(p);
    }
  }
  const flush = () => (flushing ??= drain().finally(() => { flushing = null; }));

  return {
    errors: cache.errors,
    flush,
    onStatus(cb) {
      subs.add(cb);
      cb({ online, pending: Object.keys(readPending()).length });
      return () => subs.delete(cb);
    },
    async set(path, data) {
      await cache.set(path, data);
      mark(path);
      void flush();
    },
    async del(path) {
      await cache.del(path);
      mark(path, true);
      void flush();
    },
    async get<T>(path: string) {
      await flush();
      if (readPending()[path]) return cache.get<T>(path);
      try {
        const v = await withTimeout(remote.get<T>(path), timeoutMs);
        setOnline(true);
        if (readPending()[path]) return cache.get<T>(path);
        if (v == null) await cache.del(path);
        else await cache.set(path, v);
        storage.setItem(SEEN + path, '1');
        return v;
      } catch (e) {
        setOnline(false);
        if (storage.getItem(SEEN + path)) return cache.get<T>(path);
        throw e;
      }
    },
    async list<T>(collection: string) {
      await flush();
      try {
        const rows = await withTimeout(remote.list<T>(collection), timeoutMs);
        setOnline(true);
        const pending = readPending();
        const keep = new Set(rows.map((r) => r.id));
        for (const { id, ...data } of rows) if (!pending[`${collection}/${id}`]) await cache.set(`${collection}/${id}`, data);
        for (const c of await cache.list(collection)) {
          if (!keep.has(c.id) && !pending[`${collection}/${c.id}`]) await cache.del(`${collection}/${c.id}`);
        }
        storage.setItem(SEEN + collection, '1');
      } catch (e) {
        setOnline(false);
        if (!storage.getItem(SEEN + collection)) throw e;
      }
      return cache.list<T>(collection);
    },
  };
}

export const COLLECTIONS = ['cards', 'courses', 'weeks', 'days', 'books', 'lifts', 'journal'] as const;

/** First sign-in on a device that was used without an account: send up what the account doesn't have yet. */
export async function adoptLocal(from: Store, to: Store): Promise<number> {
  let n = 0;
  for (const c of COLLECTIONS) {
    const mine = await from.list<Record<string, unknown>>(c);
    if (!mine.length) continue;
    const there = new Set((await to.list(c)).map((x) => x.id));
    for (const { id, ...data } of mine) {
      if (there.has(id)) continue;
      await to.set(`${c}/${id}`, data);
      n++;
    }
  }
  for (const p of ['settings/main', 'roadmap/main']) {
    const v = await from.get(p);
    if (v != null && (await to.get(p)) == null) { await to.set(p, v); n++; }
  }
  return n;
}
