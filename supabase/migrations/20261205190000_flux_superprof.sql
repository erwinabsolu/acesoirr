-- Parcours facon Superprof : carte enregistree (prelevee a la premiere acceptation),
-- demande = un message, reponse aux avis, statistiques publiques d'une annonce.
alter table public.profiles add column ville text, add column stripe_pm_id text;
grant update (ville) on public.profiles to authenticated;

alter table public.demandes alter column type_projet drop not null,
  alter column budget drop not null,
  alter column delai drop not null;
alter table public.demandes drop constraint if exists demandes_message_check;
alter table public.demandes add constraint demandes_message_check check (char_length(message) between 20 and 4000);

drop policy if exists "demande: creation avec Pass actif" on public.demandes;
create policy "demande: creation avec Pass ou carte" on public.demandes
  for insert to authenticated
  with check (
    entreprise_id = (select auth.uid())
    and statut = 'envoyee'
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and (p.pass_actif_jusqu > now() or p.stripe_pm_id is not null)
    )
  );

alter table public.avis add column reponse text check (reponse is null or char_length(reponse) between 2 and 2000),
  add column reponse_at timestamptz;
grant update (reponse) on public.avis to authenticated;
create policy "avis: reponse du communicant" on public.avis
  for update to authenticated
  using (exists (select 1 from public.annonces a where a.id = annonce_id and a.communicant_id = (select auth.uid())))
  with check (exists (select 1 from public.annonces a where a.id = annonce_id and a.communicant_id = (select auth.uid())));
create or replace function public.avis_reponse_date()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.reponse is distinct from old.reponse then new.reponse_at := now(); end if;
  return new;
end $$;
create trigger avis_reponse_date before update on public.avis for each row execute function public.avis_reponse_date();
revoke execute on function public.avis_reponse_date() from public, anon, authenticated;

create or replace function public.stats_annonce(p_annonce uuid)
returns table (reponse_heures numeric, entreprises int)
language sql stable security definer set search_path = '' as $$
  select
    (select round((percentile_cont(0.5) within group (order by extract(epoch from (d.repondu_at - d.created_at)) / 3600))::numeric, 1)
       from public.demandes d where d.annonce_id = p_annonce and d.repondu_at is not null),
    (select count(distinct d.entreprise_id)::int from public.demandes d where d.annonce_id = p_annonce and d.statut = 'acceptee');
$$;
grant execute on function public.stats_annonce(uuid) to anon, authenticated;
