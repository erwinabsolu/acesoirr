-- Messages seulement apres acceptation, et numeros belges bloques avant acceptation.
drop policy if exists "message: envoi par les deux parties" on public.messages;
drop policy if exists "message: envoi apres acceptation" on public.messages;
create policy "message: envoi apres acceptation" on public.messages
  for insert to authenticated
  with check (
    auteur_id = (select auth.uid())
    and exists (
      select 1 from public.demandes d
      where d.id = demande_id and d.statut = 'acceptee'
        and (select auth.uid()) in (d.entreprise_id, d.communicant_id)
    )
  );

create or replace function public.messages_filtre_coordonnees()
returns trigger language plpgsql set search_path = '' as $$
declare v_statut text;
begin
  select statut into v_statut from public.demandes where id = new.demande_id;
  if v_statut <> 'acceptee' and (
    new.contenu ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
    or new.contenu ~ '(\+33|0)[\s.-]?[1-9]([\s.-]?[0-9]{2}){4}'
    or new.contenu ~ '(\+32|0032)[\s.-]?[1-9]([\s.-]?[0-9]){7,8}'
    or new.contenu ~* '(https?://|www\.)'
  ) then
    raise exception 'Les coordonnees sont partagees automatiquement une fois la demande acceptee.';
  end if;
  return new;
end $$;
