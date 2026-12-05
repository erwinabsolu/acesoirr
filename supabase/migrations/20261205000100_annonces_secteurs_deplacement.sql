-- Les entreprises veulent quelqu'un qui connait deja leur metier et qui vient filmer sur place.
alter table public.annonces
  add column secteurs text[] not null default '{}',
  add column se_deplace boolean not null default true;
create index annonces_secteurs_idx on public.annonces using gin (secteurs);
