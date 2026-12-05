import Link from 'next/link';
import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { METIERS, PASS } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Accueil() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('annonces')
    .select(CHAMPS_CARTE)
    .eq('statut', 'publiee')
    .order('created_at', { ascending: false })
    .limit(8);
  const annonces = (data ?? []) as AnnonceCarte[];
  const notes = await notesPour(supabase, annonces.map((a) => a.id));

  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <h1>
            Tes vidéos dorment dans ton <em>téléphone</em>&nbsp;?
          </h1>
          <p className="sous">Trouve le communicant qui les fait pour toi.</p>

          <form className="recherche" action="/recherche" method="get" role="search">
            <select className="select" name="metier" aria-label="Métier recherché" defaultValue="">
              <option value="">Quel communicant ?</option>
              {METIERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <input className="input" name="ville" placeholder="Ville, ou laisse vide" aria-label="Ville" />
            <button className="btn btn-big" type="submit">
              Rechercher
            </button>
          </form>

          <p className="verbatim">
            «&nbsp;Ah ben j&apos;en ai plein. Si, si, vraiment, j&apos;en ai plein.&nbsp;» <strong>Un dirigeant, à propos des vidéos qu&apos;il n&apos;a jamais publiées.</strong>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Comment ça marche</h2>
          <div className="etapes">
            <div className="etape">
              <h3>Cherche</h3>
              <p className="muted">Vidéaste, monteur, community manager&nbsp;: compare les profils, les tarifs et les avis.</p>
            </div>
            <div className="etape">
              <h3>Contacte</h3>
              <p className="muted">
                Décris ce que tu veux en quelques lignes. Avec le {PASS.nom}, tu contactes autant de communicants que tu veux.
              </p>
            </div>
            <div className="etape">
              <h3>Publie</h3>
              <p className="muted">Le communicant accepte, vous échangez vos coordonnées, et tes vidéos sortent enfin du téléphone.</p>
            </div>
          </div>
        </div>
      </section>

      {annonces.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2>Ils sont prêts à faire tes vidéos</h2>
            <div className="grille">
              {annonces.map((a) => (
                <CarteCommunicant key={a.id} a={a} note={notes.get(a.id)} />
              ))}
            </div>
            <p style={{ marginTop: 24 }}>
              <Link href="/recherche" className="lien">
                Voir tous les communicants
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="chips" style={{ marginBottom: 40 }}>
            {METIERS.map((m) => (
              <Link key={m.id} href={`/recherche?metier=${m.id}`} className="chip">
                {m.label}
              </Link>
            ))}
          </div>
          <div className="bandeau">
            <div>
              <h2>Tu filmes, tu montes ou tu gères des réseaux&nbsp;?</h2>
              <p>Crée ton annonce gratuitement. Des entreprises te contactent directement.</p>
            </div>
            <Link href="/devenir-communicant" className="btn btn-big">
              Je crée mon annonce
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
