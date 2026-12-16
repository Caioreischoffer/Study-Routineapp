'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Nav } from '@/components/Nav';
import { AppDataProvider, useAppData } from '@/lib/app-data';
import { dueCards } from '@/lib/srs';
import { createLocalStore } from '@/lib/store/local';
import type { Store } from '@/lib/store/types';

function Chrome({ children }: { children: ReactNode }) {
  const { cards, today, ready } = useAppData();
  return (
    <>
      <Nav dueCount={dueCards(cards, today).length} />
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] md:pt-8 md:pb-16">
        {ready ? children : <p className="text-ink2">Carregando…</p>}
      </main>
    </>
  );
}

/** Picks the store on the client (Supabase when signed in, from Task 11; this device otherwise). */
export function AppShell({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store | null>(null);
  useEffect(() => {
    setStore(createLocalStore(window.localStorage));
  }, []);
  if (!store) return null;
  return (
    <AppDataProvider store={store}>
      <Chrome>{children}</Chrome>
    </AppDataProvider>
  );
}
