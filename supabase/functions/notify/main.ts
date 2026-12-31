/**
 * Sends the day's reminders. Source of the deployed `notify` function: `npm run build:notify` bundles it with lib/.
 * Callers: the scheduler (x-cron-secret), a signed-in person ({test: true}), or anyone ({publicKey: true}).
 */
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
import { parseIso } from '../../../lib/date';
import { dueNow, remindersFor } from '../../../lib/notify';
import { emptyDay, type DayRecord } from '../../../lib/store/types';
import { scheduleFor } from '../../../lib/today';
import type { Settings } from '../../../lib/types';

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Promise<Response>): void };

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

type Keys = { publicKey: string; privateKey: string };
async function config<T>(key: string): Promise<T | null> {
  const { data, error } = await db.from('notify_config').select('value').eq('key', key).maybeSingle();
  if (error) throw new Error(error.message);
  return (data?.value as T) ?? null;
}
/** Made once and kept in the database; two first runs at the same time still end with one pair. */
async function keys(): Promise<Keys> {
  const k = await config<Keys>('vapid');
  if (k) return k;
  await db.from('notify_config').upsert({ key: 'vapid', value: webpush.generateVAPIDKeys() }, { onConflict: 'key', ignoreDuplicates: true });
  return (await config<Keys>('vapid'))!;
}

type Sub = { endpoint: string; user_id: string; subscription: webpush.PushSubscription };
async function send(subs: Sub[], msg: { title: string; body: string; url: string; tag: string }, k: Keys): Promise<number> {
  let ok = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification(s.subscription, JSON.stringify(msg), { TTL: 1800, urgency: 'high', vapidDetails: { subject: 'https://plano-2027.vercel.app', ...k } });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
      else console.error('push failed', code ?? String(e));
    }
  }));
  return ok;
}

/** Clock in São Paulo, whatever the server's time zone. */
function local() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, minute: Number(p.hour) * 60 + Number(p.minute) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const body = (await req.json().catch(() => ({}))) as { publicKey?: boolean; test?: boolean };
    const k = await keys();
    if (body.publicKey) return json({ publicKey: k.publicKey });

    if (body.test) {
      const { data } = await db.auth.getUser((req.headers.get('authorization') ?? '').replace(/^Bearer /i, ''));
      if (!data.user) return json({ error: 'sign in' }, 401);
      const { data: subs } = await db.from('push_subscriptions').select('endpoint,user_id,subscription').eq('user_id', data.user.id);
      return json({ sent: await send((subs ?? []) as Sub[], { title: 'Funcionou! 🔔', body: 'É assim que os avisos da sua rotina vão chegar.', url: '/rotina', tag: 'test' }, k) });
    }

    if (req.headers.get('x-cron-secret') !== (await config<string>('cron_secret'))) return json({ error: 'forbidden' }, 403);
    const { day, minute } = local();
    const { data: subs, error } = await db.from('push_subscriptions').select('endpoint,user_id,subscription');
    if (error) throw new Error(error.message);
    let sent = 0;
    for (const user of new Set((subs as Sub[]).map((s) => s.user_id))) {
      const { data: docs, error: e } = await db.from('docs').select('path,data').eq('user_id', user).in('path', ['settings/main', `days/${day}`]);
      if (e) throw new Error(e.message);
      const get = <T,>(p: string) => docs?.find((d) => d.path === p)?.data as T | undefined;
      const settings = get<Settings>('settings/main') ?? { uni: false };
      const rec = { ...emptyDay(day), ...get<DayRecord>(`days/${day}`) };
      for (const r of dueNow(remindersFor(scheduleFor(parseIso(day), rec, settings), rec, settings), minute)) {
        // Claim it first: if two runs overlap, only one inserts the row.
        const { data: claimed } = await db.from('sent_notifications').upsert({ user_id: user, day, key: r.key }, { onConflict: 'user_id,day,key', ignoreDuplicates: true }).select('key');
        if (claimed?.length) sent += await send((subs as Sub[]).filter((s) => s.user_id === user), { title: r.title, body: r.body, url: r.url, tag: r.key }, k);
      }
    }
    return json({ sent });
  } catch (e) {
    console.error(e);
    return json({ error: 'internal' }, 500);
  }
});
