import Link from 'next/link';
import { METIERS, metierLabel } from '@/lib/constantes';
import { getSessionProfile } from '@/lib/supabase/server';
import { VILLES } from '@/lib/villes';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Devenir communicant | acesoirr',
  description: 'Vidéaste, monteur, community manager : créez votre annonce gratuitement, sans commission. Des entreprises vous contactent directement.',
};

// Verbatims reels issus des entretiens avec des dirigeants (anonymises).
const VERBATIMS = [
  { qui: 'Dirigeant, covering automobile', texte: 'J’ai eu trois commandes derrière. Mais je ne prends pas le temps de faire les montages.' },
  { qui: 'Dirigeant, transport routier', texte: 'Ah ben j’en ai plein. Si, si, vraiment, j’en ai plein.' },
  { qui: 'Coach sportif', texte: 'C’est vraiment les montages qui me prennent le plus de temps.' },
];

const FAQ = [
  { q: 'Combien coûte acesoirr pour un communicant ?', r: 'Rien. L’inscription et l’annonce sont gratuites, et nous ne prenons aucune commission sur vos prestations.' },
  {
    q: 'Comment les entreprises me contactent-elles ?',
    r: 'Elles trouvent votre annonce par métier et par ville, puis vous envoient un message qui décrit leur projet. Vous le recevez dans votre espace et par email.',
  },
  { q: 'Quand est-ce que je reçois leurs coordonnées ?', r: 'Dès que vous acceptez la demande. Avant cela, personne ne voit votre téléphone ni votre email.' },
  {
    q: 'Comment suis-je payé ?',
    r: 'Directement par l’entreprise, au tarif que vous fixez. Les entreprises paient de leur côté un Pass pour vous contacter : elles sont engagées quand elles vous écrivent.',
  },
];

export default async function DevenirCommunicant() {
  const { supabase, user, profile } = await getSessionProfile();
  const href = user && profile?.role === 'communicant' ? '/espace/annonce' : '/inscription?role=communicant&next=/espace/annonce';
  const { count } = await supabase.from('annonces').select('id', { count: 'exact', head: true }).eq('statut', 'publiee');
  const nb = count ?? 0;

  const cta = (
    <Link href={href} className="btn btn-big">
      Je crée mon annonce
    </Link>
  );

  return (
    <main>
      <section className="hero-liste">
        <div className="wrap">
          <h1>Faites des vidéos des entrepreneurs votre métier</h1>
          <ul>
            <li>
              <span aria-hidden="true">🎬</span>
              <span>Sur place, chez le client ou à distance</span>
            </li>
            <li>
              <span aria-hidden="true">💶</span>
              <span>Vous fixez vos tarifs, sans commission</span>
            </li>
            <li>
              <span aria-hidden="true">🗓️</span>
              <span>Vous choisissez les missions que vous acceptez</span>
            </li>
          </ul>
          <div style={{ marginTop: 'var(--s5)' }}>{cta}</div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="grand-titre">Ils ont des vidéos qui attendent</h2>
          <div className="trio">
            {VERBATIMS.map((v) => (
              <figure key={v.qui} className="citation">
                <blockquote>« {v.texte} »</blockquote>
                <figcaption>{v.qui}</figcaption>
              </figure>
            ))}
          </div>
          <p className="texte" style={{ marginTop: 'var(--s4)', maxWidth: '62ch' }}>
            Des artisans, des commerçants, des coachs, des transporteurs savent que la vidéo leur ramène des clients. Ils filment, parfois. Ils ne
            montent jamais. C&apos;est là que vous intervenez.
          </p>
        </div>
      </section>

      <section className="section fond-gris">
        <div className="wrap">
          <h2 className="grand-titre">Comment devenir communicant acesoirr</h2>
          <div className="trio">
            {[
              ['01', 'Créez votre annonce', 'Votre métier, un titre clair, votre méthode, votre zone, votre tarif, une vraie photo et vos réalisations. Elle est en ligne tout de suite.'],
              ['02', 'Recevez des demandes', 'Les entreprises vous écrivent pour décrire leur projet. Vous recevez un email à chaque nouvelle demande.'],
              ['03', 'Acceptez et travaillez en direct', 'Si le projet vous plaît, acceptez : vous recevez les coordonnées de l’entreprise et vous organisez la suite ensemble.'],
            ].map(([n, t, d]) => (
              <div key={n} className="etape-num">
                <span className="numero">{n}</span>
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="grand-titre">Nous sommes là pour vous</h2>
          <div className="quatuor">
            {[
              ['⚡', 'Annonce en ligne immédiatement', 'Pas d’attente de validation.'],
              ['🎯', 'Des demandes qualifiées', 'Les entreprises paient un Pass pour vous écrire.'],
              ['🔒', 'Vos coordonnées protégées', 'Partagées seulement si vous acceptez.'],
              ['⭐', 'Des avis vérifiés', 'Seules les entreprises avec qui vous avez travaillé peuvent vous noter.'],
            ].map(([i, t, d]) => (
              <div key={t} className="point">
                <span className="icone" aria-hidden="true">
                  {i}
                </span>
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section fond-gris">
        <div className="wrap">
          <h2 className="grand-titre">Votre argent, en direct</h2>
          <div className="trio">
            {[
              ['Vos tarifs', 'Vous fixez votre prix. Celui affiché sur votre annonce est celui que vous avez choisi.'],
              ['0 % de commission', 'acesoirr ne prend rien sur vos prestations, ni sur le premier client ni sur les suivants.'],
              ['Paiement direct', 'L’entreprise vous règle directement, selon ce que vous convenez ensemble.'],
            ].map(([t, d]) => (
              <div key={t} className="point">
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="grand-titre">acesoirr, c&apos;est</h2>
          <div className="chiffres">
            <div>
              <strong>{nb}</strong>
              <span>communicant{nb > 1 ? 's' : ''} en ligne</span>
            </div>
            <div>
              <strong>{METIERS.length}</strong>
              <span>métiers de la vidéo et des réseaux</span>
            </div>
            <div>
              <strong>0 %</strong>
              <span>de commission</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section fond-gris">
        <div className="wrap">
          <h2 className="grand-titre">Réussir votre annonce</h2>
          <ol className="conseils">
            <li>
              <strong>Un titre précis.</strong> Dites pour qui vous travaillez et ce que vous livrez : « Monteur vidéo pour artisans : vos vidéos de
              téléphone en Reels prêts à publier ».
            </li>
            <li>
              <strong>Une vraie photo de vous.</strong> Visage visible, lumière naturelle : les entreprises veulent savoir à qui elles parlent.
            </li>
            <li>
              <strong>Vos réalisations.</strong> Deux ou trois liens suffisent, de préférence dans le secteur de vos futurs clients.
            </li>
            <li>
              <strong>Répondre vite.</strong> Votre délai de réponse s&apos;affiche sur votre fiche. Une réponse dans la journée fait la différence.
            </li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="grand-titre">Questions fréquentes</h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p className="texte">{f.r}</p>
              </details>
            ))}
          </div>
          <p style={{ marginTop: 'var(--s3)' }}>
            <Link href="/cgu" className="lien">
              Voir les conditions générales
            </Link>
          </p>
        </div>
      </section>

      <section className="section fond-gris">
        <div className="wrap">
          <h2 className="grand-titre">Des entreprises vous cherchent</h2>
          <div className="liens-colonnes">
            <div>
              <h3>Par ville</h3>
              {VILLES.slice(0, 10).map(([v]) => (
                <Link key={v} href={`/recherche?ville=${encodeURIComponent(v)}`}>
                  Communicants à {v}
                </Link>
              ))}
            </div>
            <div>
              <h3>Par métier</h3>
              {METIERS.map((m) => (
                <Link key={m.id} href={`/recherche?metier=${m.id}`}>
                  {metierLabel(m.id)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="bandeau-final">
            <h2>Votre première demande peut arriver cette semaine.</h2>
            {cta}
          </div>
        </div>
      </section>
    </main>
  );
}
