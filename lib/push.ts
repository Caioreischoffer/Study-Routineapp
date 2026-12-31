import { supabaseClient } from './supabase-client';

const bytes = (b64: string) => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0));
const ready = () => Promise.race([navigator.serviceWorker.ready, new Promise<never>((_, no) => setTimeout(() => no(new Error('o app ainda não foi instalado neste aparelho')), 8000))]);

export type PushState = 'unsupported' | 'signed-out' | 'denied' | 'off' | 'on';

async function user() {
  const sb = supabaseClient();
  const id = sb ? (await sb.auth.getSession()).data.session?.user.id : undefined;
  return sb && id ? { sb, id } : null;
}

export async function pushState(): Promise<PushState> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported';
  if (!(await user())) return 'signed-out';
  if (Notification.permission === 'denied') return 'denied';
  const reg = await navigator.serviceWorker.getRegistration();
  return Notification.permission === 'granted' && (await reg?.pushManager.getSubscription()) ? 'on' : 'off';
}

export async function enablePush(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'off';
  const u = await user();
  if (!u) return 'signed-out';
  const reg = await ready();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    // The server makes the key pair and hands out only the public half.
    const { data, error } = await u.sb.functions.invoke('notify', { body: { publicKey: true } });
    if (error || !data?.publicKey) throw new Error('o servidor de avisos não respondeu');
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(data.publicKey) });
  }
  const { error } = await u.sb.from('push_subscriptions').upsert({ user_id: u.id, endpoint: sub.endpoint, subscription: sub.toJSON() }, { onConflict: 'endpoint' });
  if (error) throw new Error(error.message);
  return 'on';
}

export async function disablePush(): Promise<PushState> {
  const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
  if (sub) {
    const u = await user();
    await u?.sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
  }
  return 'off';
}

/** Asks the server to send a real push to this account now. */
export async function testPush(): Promise<void> {
  const u = await user();
  if (!u) throw new Error('entre na sua conta primeiro');
  const { data, error } = await u.sb.functions.invoke('notify', { body: { test: true } });
  if (error) throw new Error(error.message);
  if (!data?.sent) throw new Error('nenhum aparelho recebeu');
}
