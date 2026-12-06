import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ETAPE, PASS, aCompleter } from '@/lib/constantes';
import { synchroniserPass } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mon espace | acesoirr' };

const LIBELLES: Record<string, string> = { envoyee: 'En attente', acceptee: 'Acceptée', refusee: 'Refusée' };

function date(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

export default async function Espace({ searchParams }: { searchParams: Promise<{ portail?: string }> }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getSessionProfile();
  if (!user || !profile) redirect('/connexion?next=/espace');

  const deconnexion = (
    <form action="/deconnexion" method="post">
      <button className="btn btn-ghost">Me déconnecter</button>
    </form>
  );

  if (profile.role === 'communicant') {
    const [{ data: annonce }, { data: demandes }] = await Promise.all([
      supabase.from('annonces').select('slug, titre, statut, tarif_min, metiers, bio, methode, delai_livraison, videos, secteurs, packs, premier_echange_offert').eq('communicant_id', user.id).maybeSingle(),
      supabase
        .from('demandes')
        .select('id, nom_entreprise, prenom_contact, type_projet, statut, created_at')
        .eq('communicant_id', user.id)
        .order('created_at', { ascending: false }),
    ]);
    const nouvelles = (demandes ?? []).filter((d) => d.statut === 'envoyee').length;
    return (
      <main className="wrap espace">
        <h1>Bonjour {profile.prenom}</h1>
        <p className="muted">
          {nouvelles ? `${nouvelles} nouvelle${nouvelles > 1 ? 's' : ''} demande${nouvelles > 1 ? 's' : ''} à traiter.` : 'Aucune nouvelle demande pour le moment.'}
        </p>
        <div className="blocs">
          <div className="bloc">
            <h2>Mon annonce</h2>
            {annonce ? (
              <>
                <p className="muted">{annonce.titre}</p>
                {annonce.tarif_min == null && (
                  <p className="erreur">
                    Votre annonce est invisible : ajoutez votre prix. Les entreprises choisissent d&apos;abord sur le prix.{' '}
                    <Link href={`/espace/annonce?etape=${ETAPE.prix}`}>Ajouter mon prix</Link>
                  </p>
                )}
                {aCompleter(annonce).length > 0 && (
                  <div className="a-completer">
                    <strong>À compléter</strong>
                    {aCompleter(annonce).map((x) => (
                      <Link key={x.label} href={`/espace/annonce?etape=${x.etape}`}>
                        + {x.label}
                      </Link>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link className="btn" href={`/c/${annonce.slug}`}>
                    Voir mon annonce
                  </Link>
                  <Link className="btn btn-ghost" href="/espace/annonce">
                    Modifier
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="muted">Vous n&apos;avez pas encore d&apos;annonce. Sans annonce, les entreprises ne vous trouvent pas.</p>
                <Link className="btn" href="/espace/annonce">
                  Créer mon annonce
                </Link>
              </>
            )}
          </div>
          <div className="bloc">
            <h2>Mon compte</h2>
            <p className="muted">
              {profile.email}
              <br />
              {profile.telephone || 'Pas de téléphone renseigné'}
            </p>
            {deconnexion}
          </div>
        </div>
        <h2 style={{ fontSize: 24, marginBottom: 12 }}>Demandes reçues</h2>
        <ListeDemandes
          demandes={(demandes ?? []).map((d) => ({
            id: d.id,
            titre: `${d.prenom_contact}, ${d.nom_entreprise}`,
            sous: `Reçue le ${date(d.created_at)}`,
            statut: d.statut,
          }))}
          vide="Les demandes des entreprises apparaîtront ici."
        />
      </main>
    );
  }

  const { data: demandes } = await supabase
    .from('demandes')
    .select('id, type_projet, statut, created_at, annonces(prenom, slug)')
    .eq('entreprise_id', user.id)
    .order('created_at', { ascending: false });
  if ((!profile.pass_actif_jusqu || new Date(profile.pass_actif_jusqu) <= new Date()) && profile.stripe_customer_id) {
    try {
      profile.pass_actif_jusqu = await synchroniserPass(user.id, profile.stripe_customer_id);
    } catch {}
  }
  const passActif = profile.pass_actif_jusqu && new Date(profile.pass_actif_jusqu) > new Date();

  return (
    <main className="wrap espace">
      <h1>Bonjour {profile.prenom}</h1>
      <p className="muted">{profile.nom_entreprise}</p>
      <div className="blocs">
        <div className="bloc">
          <h2>{PASS.nom}</h2>
          {passActif ? (
            <p>
              <span className="statut statut-acceptee">Actif</span>{' '}
              <span className="muted">jusqu&apos;au {date(profile.pass_actif_jusqu)}, renouvelé automatiquement</span>
            </p>
          ) : profile.stripe_pm_id ? (
            <p className="muted">
              Carte enregistrée. Vous serez prélevé de {PASS.prixAffiche} seulement quand quelqu&apos;un acceptera votre demande.
            </p>
          ) : (
            <p className="muted">
              Pas de Pass actif. Vous enregistrez votre carte en contactant un profil : {PASS.prixAffiche}/mois, prélevés seulement à la première
              acceptation, sans engagement.
            </p>
          )}
          {profile.stripe_customer_id && (
            <form action="/api/stripe/portal" method="post">
              <button className="btn btn-ghost">Gérer ma carte ou résilier</button>
            </form>
          )}
          {sp.portail === 'indisponible' && <p className="erreur">La gestion de l&apos;abonnement est indisponible. Réessayez plus tard.</p>}
          <Link className="btn" href="/recherche">
            Voir les profils
          </Link>
        </div>
        <div className="bloc">
          <h2>Mon compte</h2>
          <p className="muted">
            {profile.email}
            <br />
            {profile.telephone || 'Pas de téléphone renseigné'}
          </p>
          {deconnexion}
        </div>
      </div>
      <h2 style={{ fontSize: 24, marginBottom: 12 }}>Mes demandes</h2>
      <ListeDemandes
        demandes={(demandes ?? []).map((d) => {
          const a = (Array.isArray(d.annonces) ? d.annonces[0] : d.annonces) as { prenom: string } | null;
          return { id: d.id, titre: a?.prenom ?? 'Profil', sous: `Reçue le ${date(d.created_at)}`, statut: d.statut };
        })}
        vide="Vous n'avez encore contacté personne."
      />
    </main>
  );
}

function ListeDemandes({ demandes, vide }: { demandes: { id: string; titre: string; sous: string; statut: string }[]; vide: string }) {
  if (!demandes.length) return <p className="muted">{vide}</p>;
  return (
    <div className="liste-demandes">
      {demandes.map((d) => (
        <Link key={d.id} href={`/espace/demandes/${d.id}`} className="demande-ligne">
          <div>
            <div style={{ fontWeight: 800 }}>{d.titre}</div>
            <div className="muted small">{d.sous}</div>
          </div>
          <span className={`statut statut-${d.statut}`}>{LIBELLES[d.statut] ?? d.statut}</span>
        </Link>
      ))}
    </div>
  );
}
