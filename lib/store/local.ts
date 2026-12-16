import type { Store } from './types';

/** Store backed by Web Storage. Unreadable values are skipped and their paths kept in `errors`. */
export function createLocalStore(storage: Storage, prefix = 'plano27v3:'): Store & { errors: string[] } {
  const errors: string[] = [];
  const read = <T>(path: string): T | null => {
    const raw = storage.getItem(prefix + path);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      if (!errors.includes(path)) errors.push(path);
      return null;
    }
  };
  return {
    errors,
    async get(path) {
      return read(path);
    },
    async set(path, data) {
      try {
        storage.setItem(prefix + path, JSON.stringify(data));
      } catch {
        throw new Error('o armazenamento do navegador está cheio ou bloqueado');
      }
    },
    async del(path) {
      storage.removeItem(prefix + path);
    },
    async list<T>(collection: string) {
      const pre = `${prefix}${collection}/`;
      const keys: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k?.startsWith(pre)) keys.push(k.slice(prefix.length));
      }
      const out: (T & { id: string })[] = [];
      for (const path of keys) {
        const v = read<T>(path);
        if (v) out.push({ ...v, id: path.slice(collection.length + 1) });
      }
      return out;
    },
  };
}
