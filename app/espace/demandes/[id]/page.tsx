import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AvisForm, Messages, Reponse } from '@/components/Demande';
import { deNom } from '@/lib/constantes';
import { getSessionProfile } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Demande | acesoirr' };

const LIBELLES: Record<string, string> = { envoyee: 'En attente de réponse', acceptee: 'Acceptée', refusee: 'Refusée' };

export default async function PageDemande({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ envoyee?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user } = await getSessionProfile();
  if (!user) redirect(`/connexion?next=/espace/demandes/${id}`);

  const { data: d } = await supabase
    .from('demandes')
    .select('*, annonces(id, prenom, slug, photo_url, titre)')
    .eq('id', id)
    .maybeSingle();
  if (!d) notFound();
  const annonce = (Array.isArray(d.annonces) ? d.annonces[0] : d.annonces) as {
    id: string;
    prenom: string;
    slug: string;
    photo_url: string | null;
    titre: string;
  };
  const estCommunicant = d.communicant_id === user.id;

  const [{ data: messages }, contacts, { data: avis }] = await Promise.all([
    supabase.from('messages').select('id, auteur_id, contenu, created_at').eq('demande_id', id).order('created_at'),
    d.statut === 'acceptee' ? supabase.rpc('contacts_demande', { p_demande: id }) : Promise.resolve({ data: null }),
    supabase.from('avis').select('id').eq('demande_id', id).maybeSingle(),
  ]);
  const contact = Array.isArray(contacts.data) ? contacts.data[0] : null;
  // Liens du communicant (reseaux, site) : jamais publics, transmis a l'entreprise apres acceptation seulement.
  let liens: string[] = [];
  if (!estCommunicant && d.statut === 'acceptee') {
    const { data: l } = await createAdminClient().from('annonces_liens').select('liens').eq('communicant_id', d.communicant_id).maybeSingle();
    liens = (l?.liens ?? []).filter((u: string) => /^https:\/\//.test(u));
  }
  const autre = estCommunicant ? `${d.prenom_contact} (${d.nom_entreprise})` : annonce.prenom;

  return (
    <main className="narrow espace">
      <p>
        <Link href="/espace" className="lien">
          ← Mon espace
        </Link>
      </p>
      {sp.envoyee && (
        <div className="encadre" style={{ margin: '16px 0', fontWeight: 700 }}>
          Votre demande est partie. {annonce.prenom} vous répond ici, et vous recevez ses coordonnées dès qu&apos;il accepte. Votre carte n&apos;est prélevée qu&apos;à ce moment-là.
        </div>
      )}
      <h1 style={{ marginTop: 16 }}>{estCommunicant ? `Demande de ${d.prenom_contact}` : `Votre demande à ${annonce.prenom}`}</h1>
      <p style={{ margin: '10px 0 24px' }}>
        <span className={`statut statut-${d.statut}`}>{LIBELLES[d.statut]}</span>
      </p>

      <div className="encadre stack">
        {estCommunicant && <div className="label">{d.nom_entreprise}</div>}
        {d.type_projet && (
          <div className="small muted">
            {[d.type_projet, d.delai].filter(Boolean).join(' · ')}
          </div>
        )}
        <p className="texte" style={{ fontSize: 16 }}>
          {d.message}
        </p>
      </div>

      {estCommunicant && d.statut === 'envoyee' && <Reponse id={id} />}

      {d.statut === 'acceptee' && contact && (
        <div className="bloc" style={{ marginTop: 24 }}>
          <h2>Coordonnées {deNom(contact.prenom)}</h2>
          <p>
            <a className="lien" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
            <br />
            {contact.telephone ? (
              <a className="lien" href={`tel:${String(contact.telephone).replace(/\s/g, '')}`}>
                {contact.telephone}
              </a>
            ) : (
              <span className="muted">Pas de téléphone renseigné</span>
            )}
          </p>
          {liens.length > 0 && (
            <div className="portfolio" style={{ marginTop: 12 }}>
              {liens.map((u) => (
                <a key={u} href={u} target="_blank" rel="noopener noreferrer nofollow">
                  {u.replace(/^https:\/\/(www\.)?/, '')}
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {d.statut === 'refusee' && !estCommunicant && (
        <div className="bloc" style={{ marginTop: 24 }}>
          <p>{annonce.prenom} n&apos;est pas disponible pour ce projet. Essayez un autre monteur : vous n&apos;êtes prélevé que quand quelqu&apos;un accepte.</p>
          <Link className="btn" href="/recherche">
            Voir d&apos;autres monteurs
          </Link>
        </div>
      )}

      {!estCommunicant && d.statut === 'envoyee' && (
        <div className="bloc" style={{ marginTop: 24 }}>
          <h2>En attente de la réponse {deNom(annonce.prenom)}</h2>
          <p className="muted">
            Vous recevez un email dès qu&apos;il accepte ou refuse. S&apos;il accepte, ses coordonnées s&apos;affichent ici et vous pourrez échanger directement.
          </p>
        </div>
      )}

      {d.statut === 'acceptee' && <Messages demandeId={id} userId={user.id} autre={autre} messages={messages ?? []} accepte />}

      {!estCommunicant && d.statut === 'acceptee' && !avis && <AvisForm demandeId={id} annonceId={annonce.id} prenom={annonce.prenom} />}
    </main>
  );
}
