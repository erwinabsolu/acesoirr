-- Liens de realisations (Instagram, TikTok...) : jamais publics, lus seulement par le proprietaire
-- et, cote serveur, par l'entreprise dont la demande est acceptee.
create table if not exists public.annonces_liens (
  communicant_id uuid primary key references auth.users(id) on delete cascade,
  liens text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.annonces_liens enable row level security;
create policy "liens: lecture par le proprietaire" on public.annonces_liens for select to authenticated using (communicant_id = (select auth.uid()));
create policy "liens: ajout par le proprietaire" on public.annonces_liens for insert to authenticated with check (communicant_id = (select auth.uid()));
create policy "liens: modification par le proprietaire" on public.annonces_liens for update to authenticated using (communicant_id = (select auth.uid())) with check (communicant_id = (select auth.uid()));
revoke all on public.annonces_liens from anon;
grant select, insert, update on public.annonces_liens to authenticated;
insert into public.annonces_liens (communicant_id, liens)
select communicant_id, portfolio from public.annonces where coalesce(array_length(portfolio, 1), 0) > 0
on conflict (communicant_id) do update set liens = excluded.liens;
alter table public.annonces drop column if exists portfolio;
grant select on public.annonces to anon, authenticated;
