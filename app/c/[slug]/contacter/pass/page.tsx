import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CarteProf, chargerCommunicant } from '@/components/CarteProf';
import { IconeCoeur, IconeRetour } from '@/components/Icones';
import { PassPaiement } from '@/components/PassPaiement';
import { PASS } from '@/lib/constantes';
import { Encart, VERBATIMS } from '@/components/Verbatims';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pass entreprise | acesoirr' };

export default async function PagePass({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user } = await getSessionProfile();
  if (!user) redirect(`/c/${slug}?contacter=1`);
  const r = await chargerCommunicant(supabase, slug);
  if (!r) notFound();

  return (
    <main className="tunnel-page">
      <Link href={`/c/${slug}/contacter`} className="tunnel-retour" aria-label="Retour au message">
        <IconeRetour size={28} />
      </Link>
      <div className="tunnel-grille">
        <div>
          <CarteProf prenom={r.a.prenom} photo={r.a.photo_url} tarif={r.a.tarif_min} metiers={r.a.metiers} note={r.note} nbAvis={r.nbAvis} offert={false} prix={false} />
          {r.a.premier_echange_offert && (
            <p className="sous-carte">
              <IconeCoeur size={22} /> {r.a.prenom} offre le 1er échange pour faire connaissance avec vous
            </p>
          )}
        </div>
        <div className="tunnel-droite">
          <div className="tete-pass">
            <div>
              <h1>Pass 1 mois</h1>
              <p className="sous-titre">Abonnement sans engagement</p>
            </div>
            <span className="prix-pastille">{PASS.prixAffiche}</span>
          </div>
          <div className="avantages">
            <div>
              <span className="rond">✓</span>
              <span>
                Prélevé uniquement quand {r.a.prenom} accepte votre demande.
                {r.a.premier_echange_offert ? ' Son 1er échange est offert !' : ''}
              </span>
            </div>
            <div>
              <span className="rond">✓</span>
              <span>Accès illimité à tous les communicants, dans tous les métiers.</span>
            </div>
          </div>
          <Encart v={VERBATIMS[0]} />
          <Suspense>
            <PassPaiement slug={slug} prenom={r.a.prenom} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
