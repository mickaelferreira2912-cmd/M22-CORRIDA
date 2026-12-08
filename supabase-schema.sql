create table if not exists public.m22_app_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null,
  atualizado_em timestamptz default now()
);
alter table public.m22_app_data enable row level security;
grant select, insert, update on table public.m22_app_data to anon;
create policy "Usuário acessa seus dados M22" on public.m22_app_data for select using (auth.uid() = user_id);
create policy "Usuário salva seus dados M22" on public.m22_app_data for insert with check (auth.uid() = user_id);
create policy "Usuário atualiza seus dados M22" on public.m22_app_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
