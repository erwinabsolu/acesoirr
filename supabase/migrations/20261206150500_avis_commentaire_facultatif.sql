-- Une note seule suffit : le commentaire devient facultatif.
alter table public.avis alter column commentaire drop not null;
alter table public.avis drop constraint avis_commentaire_check;
alter table public.avis add constraint avis_commentaire_check check (commentaire is null or char_length(commentaire) <= 2000);
