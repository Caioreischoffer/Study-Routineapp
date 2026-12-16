import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { AppDataProvider } from '@/lib/app-data';
import { createLocalStore } from '@/lib/store/local';
import type { Store } from '@/lib/store/types';
import { MemoryStorage } from './memory-storage';

/** Wednesday 16 Dec 2026, 09:10. */
export const NOW = new Date(2026, 11, 16, 9, 10);

export function renderWithData(ui: ReactNode, opts: { store?: Store; now?: Date } = {}) {
  const store = opts.store ?? createLocalStore(new MemoryStorage());
  const r = render(<AppDataProvider store={store} now={opts.now ?? NOW}>{ui}</AppDataProvider>);
  return { ...r, store };
}
