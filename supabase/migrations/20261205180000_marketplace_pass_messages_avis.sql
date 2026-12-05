-- Marketplace facon Superprof : Pass entreprise (Stripe), publication automatique, messages, avis.
-- Appliquee sur le projet Supabase le 05/12/2026.

drop table if exists public.demandes_entreprises;
drop table if exists public.communicants;

alter table public.profiles
  add column stripe_customer_id text unique,
  add column pass_actif_jusqu timestamptz;

revoke update on public.profiles from authenticated, anon;
grant update (prenom, nom_entreprise, telephone, role) on public.profiles to authenticated;
revoke insert on public.profiles from authenticated, anon;
grant insert (id, role, prenom, nom_entreprise, telephone, email) on public.profiles to authenticated;

drop trigger if exists annonces_garde_statut on public.annonces;
drop function if exists public.annonces_garde_statut();
create or replace function public.annonces_maj()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger annonces_maj before update on public.annonces
  for each row execute function public.annonces_maj();
alter table public.annonces alter column statut set default 'publiee';
alter table public.annonces add column premier_echange_offert boolean not null default false;

drop policy if exists "demande: creation par l'entreprise" on public.demandes;
create policy "demande: creation avec Pass actif" on public.demandes
  for insert to authenticated
  with check (
    entreprise_id = (select auth.uid())
    and statut = 'envoyee'
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.pass_actif_jusqu > now())
  );

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid not null references public.demandes(id) on delete cascade,
  auteur_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  contenu text not null check (char_length(contenu) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index messages_demande_idx on public.messages (demande_id, created_at);
alter table public.messages enable row level security;
create policy "message: lecture par les deux parties" on public.messages
  for select to authenticated
  using (exists (select 1 from public.demandes d where d.id = demande_id and (select auth.uid()) in (d.entreprise_id, d.communicant_id)));
create policy "message: envoi par les deux parties" on public.messages
  for insert to authenticated
  with check (
    auteur_id = (select auth.uid())
    and exists (select 1 from public.demandes d where d.id = demande_id and d.statut in ('envoyee', 'acceptee')
                and (select auth.uid()) in (d.entreprise_id, d.communicant_id))
  );

create or replace function public.messages_filtre_coordonnees()
returns trigger language plpgsql set search_path = '' as $$
declare v_statut text;
begin
  select statut into v_statut from public.demandes where id = new.demande_id;
  if v_statut <> 'acceptee' and (
    new.contenu ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
    or new.contenu ~ '(\+33|0)[\s.-]?[1-9]([\s.-]?[0-9]{2}){4}'
    or new.contenu ~* '(https?://|www\.)'
  ) then
    raise exception 'Les coordonnees sont partagees automatiquement une fois la demande acceptee.';
  end if;
  return new;
end $$;
create trigger messages_filtre_coordonnees before insert on public.messages
  for each row execute function public.messages_filtre_coordonnees();

create table public.avis (
  id uuid primary key default gen_random_uuid(),
  annonce_id uuid not null references public.annonces(id) on delete cascade,
  demande_id uuid not null unique references public.demandes(id) on delete cascade,
  entreprise_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  auteur text not null,
  note smallint not null check (note between 1 and 5),
  commentaire text not null check (char_length(commentaire) between 10 and 2000),
  created_at timestamptz not null default now()
);
create index avis_annonce_idx on public.avis (annonce_id, created_at desc);
alter table public.avis enable row level security;
create policy "avis: lecture publique" on public.avis for select to anon, authenticated using (true);
create policy "avis: apres une demande acceptee" on public.avis
  for insert to authenticated
  with check (
    entreprise_id = (select auth.uid())
    and exists (select 1 from public.demandes d where d.id = demande_id and d.annonce_id = avis.annonce_id
                and d.entreprise_id = (select auth.uid()) and d.statut = 'acceptee')
  );

create view public.annonces_notes with (security_invoker = true) as
  select annonce_id, round(avg(note)::numeric, 1) as moyenne, count(*)::int as nombre
  from public.avis group by annonce_id;
grant select on public.annonces_notes to anon, authenticated;

revoke execute on function public.messages_filtre_coordonnees() from public, anon, authenticated;
revoke execute on function public.annonces_maj() from public, anon, authenticated;
