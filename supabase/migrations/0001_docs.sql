-- One row per app document (settings/main, cards/{id}, weeks/{id}, days/{date}, ...), per user.
create table if not exists public.docs (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  path text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, path)
);

alter table public.docs enable row level security;

create policy "docs_select_own" on public.docs for select using (user_id = auth.uid());
create policy "docs_insert_own" on public.docs for insert with check (user_id = auth.uid());
create policy "docs_update_own" on public.docs for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "docs_delete_own" on public.docs for delete using (user_id = auth.uid());

create or replace function public.docs_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger docs_touch before update on public.docs for each row execute function public.docs_touch();
