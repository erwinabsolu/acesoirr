-- Audit du parcours : trois failles fermees, une regle anti-doublon.

-- 1. Une demande ne peut pas contenir de coordonnees, meme envoyee sans passer par le site.
create or replace function public.demandes_avant_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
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
  if public.contient_coordonnees(new.message) then
    raise exception 'COORDONNEES_INTERDITES';
  end if;
  new.communicant_id := v_communicant;
  new.statut := 'envoyee';
  new.repondu_at := null;
  return new;
end $$;

-- 2. Accepter ou refuser passe uniquement par le site (qui preleve le Pass a l'acceptation).
drop policy if exists "demande: reponse du communicant" on public.demandes;
revoke update on public.demandes from authenticated, anon;

create or replace function public.demandes_avant_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.statut <> old.statut then
    if old.statut <> 'envoyee' then
      raise exception 'Cette demande a deja recu une reponse';
    end if;
    new.repondu_at := now();
  end if;
  return new;
end $$;

-- 3. Le monteur peut repondre a un avis, pas modifier la note ni le commentaire.
revoke update on public.avis from authenticated, anon;
grant update (reponse) on public.avis to authenticated;

-- 4. Une seule demande en attente par entreprise et par monteur.
create unique index if not exists demandes_une_en_attente
  on public.demandes (annonce_id, entreprise_id) where statut = 'envoyee';

-- 5. Les besoins laisses sur une page vide gardent le secteur cherche.
alter table public.leads add column if not exists secteur text;
