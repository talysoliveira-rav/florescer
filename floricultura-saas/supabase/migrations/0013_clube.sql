-- Clube de Flores: simulação de assinaturas (uma por loja).
-- Guarda respostas, ajustes, etapa, planos em rascunho e se o tutorial já foi visto.
create table if not exists public.club_simulations (
  org_id uuid primary key references public.organizations(id) on delete cascade,
  state jsonb not null default '{}'::jsonb check (pg_column_size(state) < 32768),
  updated_by uuid references auth.users(id) default auth.uid(),
  updated_at timestamptz not null default now()
);
alter table public.club_simulations enable row level security;
drop policy if exists club_simulations_select on public.club_simulations;
create policy club_simulations_select on public.club_simulations for select using (public.is_member(org_id));
drop policy if exists club_simulations_insert on public.club_simulations;
create policy club_simulations_insert on public.club_simulations for insert with check (public.is_member(org_id));
drop policy if exists club_simulations_update on public.club_simulations;
create policy club_simulations_update on public.club_simulations for update using (public.is_member(org_id)) with check (public.is_member(org_id));
grant select, insert, update on public.club_simulations to authenticated;
