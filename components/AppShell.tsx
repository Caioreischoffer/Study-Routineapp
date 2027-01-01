'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Nav } from '@/components/Nav';
import { AppDataProvider, useAppData } from '@/lib/app-data';
import { dueCards } from '@/lib/srs';
import { createLocalStore } from '@/lib/store/local';
import { createSupabaseStore, type DocsClient } from '@/lib/store/supabase';
import { adoptLocal, createSyncedStore, type SyncedStore, type SyncStatus } from '@/lib/store/synced';
import type { Store } from '@/lib/store/types';
import { supabaseClient } from '@/lib/supabase-client';
import { applyScene } from '@/lib/theme';
import { Opening, Scene } from '@/components/inicio/Scene';

type Shell = { store: Store; synced: SyncedStore | null };

/** Quiet when everything is saved and sent; says so when it isn't. */
function SyncLine({ synced }: { synced: SyncedStore | null }) {
  const [s, setS] = useState<SyncStatus>({ online: true, pending: 0 });
  useEffect(() => synced?.onStatus(setS), [synced]);
  if (synced && s.online) return null;
  return (
    <p role="status" className="mb-4 flex flex-wrap items-center gap-x-2 rounded-lg border border-ln bg-sf2 px-3 py-2 text-sm text-ink2">
      {synced ? `Sem conexão. Tudo fica salvo aqui${s.pending ? ` (${s.pending} para enviar)` : ''} e sincroniza quando a internet voltar.` : 'Salvando só neste aparelho.'}
      {!synced && supabaseClient() && <Link href="/entrar" className="font-semibold text-pri-tx underline underline-offset-2">Entrar para sincronizar</Link>}
    </p>
  );
}

function Chrome({ children, synced }: { children: ReactNode; synced: SyncedStore | null }) {
  const { cards, today, ready, settings } = useAppData();
  const path = usePathname();
  useEffect(() => { if (ready) applyScene(settings.scene); }, [ready, settings.scene]);
  return (
    <>
      {path !== '/rotina' && <><Scene id={settings.scene} home={false} /><Opening /></>}
      <Nav dueCount={dueCards(cards, today).length} />
      <main className="px-4 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] md:pt-8 md:pr-6 md:pb-8 md:pl-46"><div className={path === '/rotina' ? '' : 'mx-auto max-w-6xl'}>
        <SyncLine synced={synced} />
        {ready ? <div key={path} className={path === '/rotina' ? '' : 'tela'}>{children}</div> : <p className="text-ink2">Carregando…</p>}
      </div></main>
    </>
  );
}

const UID = 'plano27:uid';

/** Picks the store on the client: this device plus Supabase when signed in, this device only otherwise. */
export function AppShell({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Shell | null>(null);
  useEffect(() => {
    const local = createLocalStore(window.localStorage);
    const alone = () => setState({ store: local, synced: null });
    const account = async (uid: string) => {
      const synced = createSyncedStore(createSupabaseStore(sb as unknown as DocsClient, uid), window.localStorage, uid);
      if (localStorage.getItem(UID) !== uid) {
        // First time with this account here: bring what was saved on this device.
        try {
          await adoptLocal(local, synced);
          localStorage.setItem(UID, uid);
        } catch {
          /* offline: the load screen offers a retry, and this runs again next time */
        }
      }
      setState({ store: synced, synced });
    };
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const sb = supabaseClient();
    if (!sb) return alone();
    const known = localStorage.getItem(UID);
    sb.auth.getSession().then(
      ({ data, error }) => {
        const uid = data.session?.user.id ?? (error ? known : null);
        // An expired session with no internet is still the same person: keep using their saved copy.
        if (uid || (known && !navigator.onLine)) void account((uid ?? known)!);
        else alone();
      },
      () => (known ? void account(known) : alone()),
    );
  }, []);
  if (!state) return null;
  return (
    <AppDataProvider store={state.store}>
      <Chrome synced={state.synced}>{children}</Chrome>
    </AppDataProvider>
  );
}
