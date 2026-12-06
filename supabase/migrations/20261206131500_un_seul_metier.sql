alter table public.annonces drop constraint if exists annonces_un_seul_metier;
alter table public.annonces add constraint annonces_un_seul_metier check (cardinality(metiers) = 1 and metiers[1] in ('monteur','videaste','community-manager')) not valid;
