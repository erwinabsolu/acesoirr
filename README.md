# acesoirr

Mise en relation entre entreprises et communicants (vidéastes, monteurs, community managers), sur la mécanique de Superprof.

- Les communicants publient leur annonce gratuitement (5 étapes), publiée immédiatement.
- Les entreprises cherchent, consultent les profils, décrivent leur besoin, créent leur compte puis activent le **Pass entreprise (79 €/mois, Stripe)** pour envoyer leur demande.
- Le communicant accepte ou refuse ; les coordonnées sont révélées des deux côtés à l'acceptation. Messagerie et avis inclus.

Stack : Next.js (Vercel), Supabase (auth + base + photos), Stripe (abonnement, portail client).

## Variables d'environnement (Vercel)

Voir `.env.example`. À renseigner : `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`. Optionnel : `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_SITE_URL`.

Le produit et le prix Stripe du Pass, ainsi que le portail client, sont créés automatiquement au premier usage. Aucun webhook à configurer : le statut du Pass est relu chez Stripe.
