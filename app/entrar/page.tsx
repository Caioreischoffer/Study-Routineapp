'use client';
import { Hero } from '@/components/ui/Hero';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { supabaseClient } from '@/lib/supabase-client';

/** Magic-link sign-in. After the link is opened, the session is picked up on load and data syncs. */
export default function EntrarPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | string>('idle');
  const sb = supabaseClient();
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    setState('sending');
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/rotina` } });
    setState(error ? `Não consegui enviar o link: ${error.message}` : 'sent');
  };
  return (
    <div className="mx-auto grid max-w-md gap-4">
      <Hero art="engrenagem" title="Conta" sub="Para ter tudo em qualquer aparelho." />
      <Section title="Sincronizar entre aparelhos">
        <div className="grid gap-3 p-4">
          {!sb ? (
            <p className="text-ink2">A sincronização ainda não foi configurada neste app. Seus dados ficam salvos neste aparelho; use Plano → Backup para levar para outro.</p>
          ) : state === 'sent' ? (
            <p role="status">Link enviado. Abra o e-mail neste aparelho e toque no link para entrar.</p>
          ) : (
            <form onSubmit={send} className="grid gap-3">
              <label className="grid gap-1 font-semibold text-ink2">
                E-mail
                <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-11 rounded-lg border border-ln-in bg-sf px-3 text-base font-normal text-ink" />
              </label>
              <Button variant="primary" type="submit" disabled={state === 'sending'} className="w-fit">{state === 'sending' ? 'Enviando…' : 'Enviar link de acesso'}</Button>
              {state !== 'idle' && state !== 'sending' && <p role="alert" className="text-dg-tx">{state}</p>}
            </form>
          )}
        </div>
      </Section>
    </div>
  );
}
