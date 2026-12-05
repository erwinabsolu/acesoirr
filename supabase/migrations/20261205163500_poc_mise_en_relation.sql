-- POC acesoirr : mise en relation manuelle. Deux formulaires, aucune lecture publique.
-- Appliquee sur le projet Supabase le 05/12/2026.

create table public.communicants (
  id uuid primary key default gen_random_uuid(),
  prenom text not null check (char_length(prenom) between 1 and 80),
  specialite text not null check (specialite in ('filmer', 'monter', 'les_deux')),
  portfolio text not null check (char_length(portfolio) between 4 and 500),
  telephone text not null check (char_length(telephone) between 6 and 30),
  notes text,
  created_at timestamptz not null default now()
);

create table public.demandes_entreprises (
  id uuid primary key default gen_random_uuid(),
  prenom text not null check (char_length(prenom) between 1 and 80),
  entreprise text not null check (char_length(entreprise) between 1 and 200),
  telephone text not null check (char_length(telephone) between 6 and 30),
  situation text not null check (situation in ('tournees_pas_montees', 'jamais_tournees', 'sais_pas_par_ou_commencer')),
  statut text not null default 'nouvelle' check (statut in ('nouvelle', 'mise_en_relation', 'video_publiee', 'perdue')),
  communicant_id uuid references public.communicants(id) on delete set null,
  mis_en_relation_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
create index demandes_entreprises_statut_idx on public.demandes_entreprises (statut, created_at desc);
create index demandes_entreprises_communicant_idx on public.demandes_entreprises (communicant_id);

alter table public.communicants enable row level security;
alter table public.demandes_entreprises enable row level security;

revoke all on public.communicants from anon, authenticated;
revoke all on public.demandes_entreprises from anon, authenticated;
grant insert (prenom, specialite, portfolio, telephone) on public.communicants to anon;
grant insert (prenom, entreprise, telephone, situation) on public.demandes_entreprises to anon;

create policy "formulaire communicant" on public.communicants
  for insert to anon with check (true);
create policy "formulaire entreprise" on public.demandes_entreprises
  for insert to anon with check (statut = 'nouvelle' and communicant_id is null);
