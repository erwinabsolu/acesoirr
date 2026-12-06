import { sansCoordonnees } from '@/lib/coordonnees';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { CarteProf, chargerCommunicant } from '@/components/CarteProf';
import { IconeEclair, IconeRetour } from '@/components/Icones';
import { Programmer } from '@/components/Programmer';
import { metierLabel } from '@/lib/constantes';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Programmez votre premier échange | acesoirr' };

export default async function PageMessage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user, profile } = await getSessionProfile();
  if (!user || !profile) redirect(`/c/${slug}?contacter=1`);
  const r = await chargerCommunicant(supabase, slug);
  if (!r) notFound();
  if (r.a.communicant_id === user.id) redirect(`/c/${slug}`);
  const metier = metierLabel(r.a.metiers[0] ?? 'monteur').toLowerCase();
  // Un email tape par erreur dans le prenom ou l'entreprise ne doit pas finir dans le message.
  const prenom = sansCoordonnees(profile.prenom);
  const entreprise = sansCoordonnees(profile.nom_entreprise);
  const message = `Bonjour ${r.a.prenom},
${prenom ? `Je m'appelle ${prenom}${entreprise ? `, de ${entreprise}` : ''}, et je cherche` : `${entreprise ? `Pour ${entreprise}, je cherche` : 'Je cherche'}`} un ${metier}.
J'ai des vidéos de mon activité sur mon téléphone que je n'ai jamais publiées, et je n'ai pas le temps de m'en occuper.
J'aimerais qu'on en fasse des contenus pour mes réseaux, idéalement au plus tôt.
Est-ce que cela vous irait ? Pouvez-vous me recontacter pour qu'on en parle ?
Belle journée,
${prenom}`;

  return (
    <main className="tunnel-page">
      <Link href={`/c/${slug}`} className="tunnel-retour" aria-label="Retour au profil">
        <IconeRetour size={28} />
      </Link>
      <div className="tunnel-grille">
        <div>
          <CarteProf prenom={r.a.prenom} photo={r.a.photo_url} tarif={r.a.tarif_min} metiers={r.a.metiers} note={r.note} nbAvis={r.nbAvis} offert={r.a.premier_echange_offert} />
          {r.reponseH != null && (
            <p className="sous-carte">
              <IconeEclair size={22} /> Disponible et répond en général en {r.reponseH < 1 ? 'moins d’une heure' : `${Math.round(r.reponseH)} h`}
            </p>
          )}
        </div>
        <div className="tunnel-droite">
          <h1>Programmez</h1>
          <p className="sous-titre">votre premier échange avec {r.a.prenom}</p>
          <Programmer slug={slug} messageInitial={message} ville={profile.ville || ''} telephone={profile.telephone || ''} />
        </div>
      </div>
    </main>
  );
}
