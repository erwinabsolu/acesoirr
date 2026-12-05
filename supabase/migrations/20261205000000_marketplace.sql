-- acesoirr : marketplace entreprises / communicants (POC, sans paiement)

-- PROFILS ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('entreprise', 'communicant')),
  prenom text,
  nom_entreprise text,
  telephone text,
  email text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profil: lecture du sien" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profil: mise a jour du sien" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profil: creation du sien" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, prenom, nom_entreprise, telephone, email)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'role', ''),
    nullif(new.raw_user_meta_data ->> 'prenom', ''),
    nullif(new.raw_user_meta_data ->> 'nom_entreprise', ''),
    nullif(new.raw_user_meta_data ->> 'telephone', ''),
    new.email
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ANNONCES --------------------------------------------------------------
create table public.annonces (
  id uuid primary key default gen_random_uuid(),
  communicant_id uuid not null unique references public.profiles(id) on delete cascade,
  slug text not null unique,
  prenom text not null,
  titre text not null check (char_length(titre) >= 40),
  metiers text[] not null default '{}',
  bio text not null,
  methode text,
  ville text,
  a_distance boolean not null default false,
  tarif_min integer check (tarif_min >= 0),
  photo_url text,
  portfolio text[] not null default '{}',
  statut text not null default 'en_attente' check (statut in ('brouillon', 'en_attente', 'publiee')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index annonces_statut_idx on public.annonces (statut, created_at desc);
create index annonces_metiers_idx on public.annonces using gin (metiers);
alter table public.annonces enable row level security;

create policy "annonce: lecture publiee ou la sienne" on public.annonces
  for select to anon, authenticated
  using (statut = 'publiee' or communicant_id = (select auth.uid()));
create policy "annonce: creation de la sienne" on public.annonces
  for insert to authenticated with check (communicant_id = (select auth.uid()));
create policy "annonce: mise a jour de la sienne" on public.annonces
  for update to authenticated
  using (communicant_id = (select auth.uid())) with check (communicant_id = (select auth.uid()));

-- Seul l'admin (tableau de bord Supabase) peut publier une annonce.
create or replace function public.annonces_garde_statut()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if (select auth.role()) in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      if new.statut = 'publiee' then new.statut := 'en_attente'; end if;
    elsif new.statut = 'publiee' and old.statut <> 'publiee' then
      new.statut := old.statut;
    end if;
  end if;
  return new;
end $$;

create trigger annonces_garde_statut
  before insert or update on public.annonces for each row execute function public.annonces_garde_statut();

-- DEMANDES --------------------------------------------------------------
create table public.demandes (
  id uuid primary key default gen_random_uuid(),
  annonce_id uuid not null references public.annonces(id) on delete cascade,
  communicant_id uuid references public.profiles(id) on delete cascade,
  entreprise_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  nom_entreprise text not null,
  prenom_contact text not null,
  type_projet text not null,
  budget text not null,
  delai text not null,
  message text not null check (char_length(message) >= 50),
  statut text not null default 'envoyee' check (statut in ('envoyee', 'acceptee', 'refusee')),
  created_at timestamptz not null default now(),
  repondu_at timestamptz
);
create index demandes_communicant_idx on public.demandes (communicant_id, created_at desc);
create index demandes_entreprise_idx on public.demandes (entreprise_id, created_at desc);
create index demandes_annonce_idx on public.demandes (annonce_id);
alter table public.demandes enable row level security;

create policy "demande: lecture par les deux parties" on public.demandes
  for select to authenticated
  using (entreprise_id = (select auth.uid()) or communicant_id = (select auth.uid()));
create policy "demande: creation par l'entreprise" on public.demandes
  for insert to authenticated
  with check (entreprise_id = (select auth.uid()) and statut = 'envoyee');
create policy "demande: reponse du communicant" on public.demandes
  for update to authenticated
  using (communicant_id = (select auth.uid()))
  with check (communicant_id = (select auth.uid()) and statut in ('acceptee', 'refusee'));

-- Le communicant ne peut modifier que le statut.
revoke update on public.demandes from authenticated, anon;
grant update (statut) on public.demandes to authenticated;

create or replace function public.demandes_avant_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_communicant uuid;
begin
  select a.communicant_id into v_communicant
  from public.annonces a where a.id = new.annonce_id and a.statut = 'publiee';
  if v_communicant is null then
    raise exception 'Annonce introuvable';
  end if;
  if v_communicant = new.entreprise_id then
    raise exception 'Impossible de se contacter soi-meme';
  end if;
  new.communicant_id := v_communicant;
  new.statut := 'envoyee';
  new.repondu_at := null;
  return new;
end $$;

create trigger demandes_avant_insert
  before insert on public.demandes for each row execute function public.demandes_avant_insert();

create or replace function public.demandes_avant_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.statut <> old.statut then new.repondu_at := now(); end if;
  return new;
end $$;

create trigger demandes_avant_update
  before update on public.demandes for each row execute function public.demandes_avant_update();

-- Coordonnees revelees uniquement apres acceptation.
create or replace function public.contacts_demande(p_demande uuid)
returns table (email text, telephone text, prenom text)
language sql stable security definer set search_path = '' as $$
  select p.email, p.telephone, p.prenom
  from public.demandes d
  join public.profiles p
    on p.id = case when d.entreprise_id = (select auth.uid()) then d.communicant_id else d.entreprise_id end
  where d.id = p_demande
    and d.statut = 'acceptee'
    and (select auth.uid()) in (d.entreprise_id, d.communicant_id);
$$;
revoke execute on function public.contacts_demande(uuid) from public, anon;
grant execute on function public.contacts_demande(uuid) to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.demandes_avant_insert() from public, anon, authenticated;

-- LEADS (recherche sans resultat) ---------------------------------------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email like '%@%'),
  metier text,
  ville text,
  besoin text not null,
  created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
create policy "lead: depot public" on public.leads
  for insert to anon, authenticated with check (true);

-- PHOTOS ----------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "photos: depot dans son dossier" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: remplacement dans son dossier" on storage.objects
  for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: suppression dans son dossier" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
