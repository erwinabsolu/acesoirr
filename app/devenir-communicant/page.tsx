import Link from 'next/link';
import { getSessionProfile } from '@/lib/supabase/server';

export const metadata = { title: 'Devenir communicant | acesoirr' };

export default async function DevenirCommunicant() {
  const { user, profile } = await getSessionProfile();
  const href = user && profile?.role === 'communicant' ? '/espace/annonce' : '/inscription?role=communicant&next=/espace/annonce';
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <h1>
            Des entrepreneurs ont des vidéos <em>à faire</em>.
          </h1>
          <p className="sous">Tu filmes, tu montes ou tu gères des réseaux&nbsp;? Ils te contactent directement.</p>
          <div style={{ marginTop: 32 }}>
            <Link href={href} className="btn btn-big">
              Je crée mon annonce gratuitement
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Comment ça marche</h2>
          <div className="etapes">
            <div className="etape">
              <h3>Crée ton annonce</h3>
              <p className="muted">5 étapes : ton métier, ton titre, ta méthode, ta zone et ton tarif, ta photo et tes réalisations.</p>
            </div>
            <div className="etape">
              <h3>Reçois des demandes</h3>
              <p className="muted">Les entreprises te décrivent leur projet, leur budget et leur délai. Tu acceptes ou tu refuses.</p>
            </div>
            <div className="etape">
              <h3>Travaille en direct</h3>
              <p className="muted">Quand tu acceptes, vous recevez vos coordonnées. Tu fixes tes tarifs, l&apos;inscription est gratuite et sans commission.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
