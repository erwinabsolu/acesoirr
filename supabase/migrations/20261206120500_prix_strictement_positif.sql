alter table public.annonces drop constraint if exists annonces_tarif_positif;
alter table public.annonces add constraint annonces_tarif_positif check (tarif_min is null or tarif_min > 0);
