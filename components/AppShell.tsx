'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Nav } from '@/components/Nav';
import { AppDataProvider, useAppData } from '@/lib/app-data';
import { dueCards } from '@/lib/srs';
import { createLocalStore } from '@/lib/store/local';
import { createSupabaseStore, type DocsClient } from '@/lib/store/supabase';
import type { Store } from '@/lib/store/types';
import { supabaseClient } from '@/lib/supabase-client';

function Chrome({ children, synced }: { children: ReactNode; synced: boolean }) {
  const { cards, today, ready } = useAppData();
  return (
    <>
      <Nav dueCount={dueCards(cards, today).length} />
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] md:pt-8 md:pb-16">
        {!synced && (
          <p role="status" className="mb-4 flex flex-wrap items-center gap-x-2 rounded-lg border border-ln bg-sf2 px-3 py-2 text-sm text-ink2">
            Salvando só neste aparelho.
            {supabaseClient() && <Link href="/entrar" className="font-semibold text-pri-tx underline underline-offset-2">Entrar para sincronizar</Link>}
          </p>
        )}
        {ready ? children : <p className="text-ink2">Carregando…</p>}
      </main>
    </>
  );
}

/** Picks the store on the client: Supabase when configured and signed in, this device otherwise. */
export function AppShell({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ store: Store; synced: boolean } | null>(null);
  useEffect(() => {
    const local = () => setState({ store: createLocalStore(window.localStorage), synced: false });
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const sb = supabaseClient();
    if (!sb) return local();
    sb.auth.getSession().then(
      ({ data }) => {
        const uid = data.session?.user.id;
        // The real client matches DocsClient; the cast skips comparing supabase-js's very deep generic types (TS2589).
        if (uid) setState({ store: createSupabaseStore(sb as unknown as DocsClient, uid), synced: true });
        else local();
      },
      local,
    );
  }, []);
  if (!state) return null;
  return (
    <AppDataProvider store={state.store}>
      <Chrome synced={state.synced}>{children}</Chrome>
    </AppDataProvider>
  );
}
