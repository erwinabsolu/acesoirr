-- Fiche au format Superprof : tarifs, packs, 1er echange, precisions, langues, delai, videos.
alter table public.annonces
  add column if not exists tarif_distance integer,
  add column if not exists packs jsonb not null default '[]'::jsonb,
  add column if not exists premier_echange_duree text,
  add column if not exists precisions text,
  add column if not exists langues text[] not null default '{Français}',
  add column if not exists delai_livraison text,
  add column if not exists videos text[] not null default '{}';

alter table public.annonces drop constraint if exists annonces_tarif_distance_positif;
alter table public.annonces add constraint annonces_tarif_distance_positif check (tarif_distance is null or tarif_distance > 0);

-- Aucune coordonnee dans les textes publics : email, telephone FR/BE, lien, @compte, nom de domaine.
create or replace function public.contient_coordonnees(t text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(t, '') ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
      or coalesce(t, '') ~ '(\+33|0033|0)[\s.-]?[1-9]([\s.-]?[0-9]{2}){4}'
      or coalesce(t, '') ~ '(\+32|0032)[\s.-]?[1-9]([\s.-]?[0-9]){7,8}'
      or coalesce(t, '') ~* '(https?://|www\.)'
      or coalesce(t, '') ~* '(^|[\s(])@[a-z0-9_.]{2,}'
      or coalesce(t, '') ~* '\m[a-z0-9-]+\.(com|fr|be|net|org|io|co|me|tv|ly|app|studio|eu)\M'
$$;

create or replace function public.annonces_sans_coordonnees() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.contient_coordonnees(concat_ws(' ', new.titre, new.bio, new.methode, new.precisions)) then
    raise exception 'COORDONNEES_INTERDITES';
  end if;
  return new;
end $$;

drop trigger if exists annonces_sans_coordonnees on public.annonces;
create trigger annonces_sans_coordonnees before insert or update on public.annonces
  for each row execute function public.annonces_sans_coordonnees();

-- Videos de realisations hebergees chez nous (aucun compte externe visible).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "videos: depot dans son dossier" on storage.objects;
create policy "videos: depot dans son dossier" on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "videos: suppression dans son dossier" on storage.objects;
create policy "videos: suppression dans son dossier" on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and (storage.foldername(name))[1] = (select auth.uid())::text);
