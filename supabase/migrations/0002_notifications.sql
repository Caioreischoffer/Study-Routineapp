-- Devices that receive reminders, what was already sent, and the function's own settings.
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
create policy "push_select_own" on public.push_subscriptions for select using (user_id = (select auth.uid()));
create policy "push_insert_own" on public.push_subscriptions for insert with check (user_id = (select auth.uid()));
create policy "push_update_own" on public.push_subscriptions for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "push_delete_own" on public.push_subscriptions for delete using (user_id = (select auth.uid()));

-- One row per reminder per day: a second run in the same minutes sends nothing.
create table if not exists public.sent_notifications (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, day, key)
);
alter table public.sent_notifications enable row level security;

-- Signing keys (made by the function on its first run) and the scheduler's password. No policy: only the server reads it.
create table if not exists public.notify_config (key text primary key, value jsonb not null);
alter table public.notify_config enable row level security;
revoke all on public.notify_config, public.sent_notifications from anon, authenticated;
insert into public.notify_config values ('cron_secret', to_jsonb(gen_random_uuid()::text || gen_random_uuid()::text)) on conflict do nothing;

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule('notify-every-minute', '* * * * *', $$
  select net.http_post(
    url := 'https://zfmlmkguaytrrsowudsi.supabase.co/functions/v1/notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select value #>> '{}' from public.notify_config where key = 'cron_secret')),
    body := '{}'::jsonb
  ) where exists (select 1 from public.push_subscriptions);
$$);
select cron.schedule('notify-cleanup', '17 6 * * *', $$
  delete from public.sent_notifications where day < current_date - 7;
  delete from cron.job_run_details where end_time < now() - interval '3 days';
$$);
