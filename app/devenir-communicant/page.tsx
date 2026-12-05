import Link from 'next/link';
import { getSessionProfile } from '@/lib/supabase/server';

export const metadata = { title: 'Devenir communicant | acesoirr' };

export default async function DevenirCommunicant() {
  const { user, profile } = await getSessionProfile();
  const href = user && profile?.role === 'communicant' ? '/espace/annonce' : '/inscription?role=communicant&next=/espace/annonce';
  return (
    <main>
      <section className="hero-simple">
        <div className="wrap">
          <h1>
            Des entrepreneurs ont des vidéos <em>à faire</em>.
          </h1>
          <p className="sous">Vous filmez, montez ou gérez des réseaux&nbsp;? Des entreprises vous contactent directement.</p>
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
              <h3>Créez votre annonce</h3>
              <p className="muted">5 étapes : votre métier, votre titre, votre méthode, votre zone et votre tarif, votre photo et vos réalisations.</p>
            </div>
            <div className="etape">
              <h3>Reçois des demandes</h3>
              <p className="muted">Les entreprises vous décrivent leur projet. Vous acceptez ou vous refusez.</p>
            </div>
            <div className="etape">
              <h3>Travaille en direct</h3>
              <p className="muted">Quand vous acceptez, vous recevez vos coordonnées. Vous fixez vos tarifs, l&apos;inscription est gratuite et sans commission.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
