'use client';
import { Hero } from '@/components/ui/Hero';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CheckRow } from '@/components/ui/CheckRow';
import { Section } from '@/components/ui/Section';
import { REMINDERS, reminderOn, remindersFor } from '@/lib/notify';
import { disablePush, enablePush, pushState, testPush, type PushState } from '@/lib/push';
import { fromMinutes } from '@/lib/date';
import { useToday } from '@/lib/use-today';

const MSG: Record<PushState, string> = {
  unsupported: 'Este navegador não recebe avisos. No celular, abra pelo Chrome e instale o app na tela inicial.',
  'signed-out': 'Entre na sua conta para receber avisos com o app fechado.',
  denied: 'Os avisos estão bloqueados. No Android: Configurações → Apps → Caio X (ou Chrome) → Notificações → Permitir.',
  off: 'Os avisos estão desligados neste aparelho.',
  on: 'Avisos ligados neste aparelho.',
};

export default function NotificacoesPage() {
  const t = useToday();
  const [s, setS] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { pushState().then(setS, () => setS('unsupported')); }, []);
  const run = async (f: () => Promise<PushState | void>, ok: string) => {
    setBusy(true);
    try {
      const r = await f();
      if (r) setS(r);
      if (!r || r === 'on') t.toast(ok);
    } catch (e) {
      t.toast(`Não deu certo: ${e instanceof Error ? e.message : String(e)}`, true);
    } finally {
      setBusy(false);
    }
  };
  const today = remindersFor(t.schedule, t.rec, t.settings).sort((a, b) => a.at - b.at);
  return (
    <div className="grid gap-4">
      <Hero art="sino" title="Avisos" sub="O que chega no celular, e quando." />
      <Section title="Neste aparelho">
        <div className="grid gap-3 p-4">
          <p role="status">{s ? MSG[s] : 'Verificando…'}</p>
          <div className="flex flex-wrap gap-2">
            {s === 'signed-out' && <Link href="/entrar" className="inline-flex min-h-11 items-center rounded-lg bg-pri-btn px-4 font-semibold text-pri-on">Entrar</Link>}
            {s === 'off' && <Button variant="primary" disabled={busy} onClick={() => run(enablePush, 'Avisos ligados.')}>Ligar avisos</Button>}
            {s === 'on' && <><Button variant="primary" disabled={busy} onClick={() => run(testPush, 'Teste enviado. Deve chegar em alguns segundos.')}>Enviar um teste</Button><Button variant="ghost" disabled={busy} onClick={() => run(disablePush, '')}>Desligar</Button></>}
          </div>
          <details className="text-sm text-ink2"><summary className="min-h-11 cursor-pointer content-center font-semibold">O aviso atrasa?</summary>No Samsung: Configurações → Apps → Chrome → Bateria → <b>Sem restrição</b>.</details>
        </div>
      </Section>
      <Section title="O que avisar">
        <ul>{REMINDERS.map((r) => <CheckRow key={r.kind} strike={false} label={r.label} checked={reminderOn(r.kind, t.settings)} meta={r.lead ? `${r.lead} min antes` : 'na hora'} onChange={(on) => t.saveSettings({ ...t.settings, notifications: { ...t.settings.notifications, [r.kind]: on } })} />)}</ul>
      </Section>
      <Section title="Avisos de hoje" aside={<span className="text-ink3">{today.length}</span>}>
        <ul className="grid gap-1 p-4">{today.map((r) => <li key={r.key}><b className="tabular-nums">{fromMinutes(r.at)}</b> · {r.title}</li>)}</ul>
      </Section>
    </div>
  );
}
