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
  { qui: 'Dirigeant', role: 'Covering automobile', texte: 'J’ai eu trois commandes derrière. Mais je ne prends pas le temps de faire les montages.' },
  { qui: 'Dirigeant', role: 'Transport routier', texte: 'Ah ben j’en ai plein. Si, si, vraiment, j’en ai plein.' },
  { qui: 'Coach', role: 'Sport et coaching', texte: 'C’est vraiment les montages qui me prennent le plus de temps.' },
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

const ETAPES = [
  ['01', 'Créez votre annonce gratuitement', 'Votre métier, un titre clair, votre méthode, votre zone, votre tarif, une vraie photo et vos réalisations. Elle est en ligne tout de suite.'],
  ['02', 'Fixez vos conditions', 'Vos tarifs, votre zone, sur place ou à distance, le premier échange offert ou non : c’est vous qui décidez.'],
  ['03', 'Recevez des demandes et acceptez', 'Les entreprises vous décrivent leur projet. Si le projet vous plaît, acceptez : vous recevez leurs coordonnées et travaillez en direct.'],
];

export default async function DevenirCommunicant() {
  const { supabase, user, profile } = await getSessionProfile();
  const dejaCommunicant = !!user && profile?.role === 'communicant';
  const hrefAnnonce = dejaCommunicant ? '/espace/annonce' : '/inscription?role=communicant&next=/espace/annonce';
  const { count } = await supabase.from('annonces').select('id', { count: 'exact', head: true }).eq('statut', 'publiee');
  const nb = count ?? 0;

  return (
    <main className="page-devenir">
      <section className="devenir-hero">
        <div className="narrow">
          <h1>Filmer, monter, publier : vivre de votre savoir-faire</h1>
          <div className="carte-inscription">
            <h2>Créez votre annonce</h2>
            {dejaCommunicant ? (
              <Link href="/espace/annonce" className="btn btn-big btn-block">
                Gérer mon annonce
              </Link>
            ) : (
              <form action="/inscription" method="get" className="stack">
                <input type="hidden" name="role" value="communicant" />
                <input type="hidden" name="next" value="/espace/annonce" />
                <input className="input" type="email" name="email" placeholder="Email" autoComplete="email" aria-label="Email" required />
                <button className="btn btn-big btn-block">Inscription par e-mail</button>
              </form>
            )}
            {!user && (
              <p className="muted" style={{ textAlign: 'center' }}>
                Vous avez déjà un compte ?
                <br />
                <Link href="/connexion?next=/espace/annonce" style={{ fontWeight: 700, color: 'var(--ink)', textDecoration: 'none' }}>
                  Connexion
                </Link>
              </p>
            )}
          </div>
          <div className="devenir-intro">
            <p>
              Des artisans, des commerçants, des coachs et des transporteurs cherchent quelqu&apos;un pour filmer, monter et publier leurs vidéos.
              Ils savent que la vidéo leur ramène des clients, ils n&apos;ont pas le temps de s&apos;en occuper.
            </p>
            <p>Vidéo, montage, réseaux sociaux, photo, motion design, graphisme : {METIERS.length} métiers recherchés.</p>
            <ul>
              <li>
                <span aria-hidden="true">🎬</span> Travaillez <strong>sur place ou à distance</strong>
              </li>
              <li>
                <span aria-hidden="true">💶</span> <strong>Fixez vos tarifs</strong>, sans commission
              </li>
              <li>
                <span aria-hidden="true">🗓️</span> <strong>Choisissez</strong> les missions que vous acceptez
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="narrow">
          <h2 className="titre-centre">Ils ont des vidéos qui attendent</h2>
          <div className="pile">
            {VERBATIMS.map((v) => (
              <figure key={v.role} className="temoignage">
                <figcaption>
                  <strong>{v.qui}</strong>
                  <span>{v.role}</span>
                </figcaption>
                <blockquote>{v.texte}</blockquote>
              </figure>
            ))}
          </div>
          <h2 className="titre-gauche">Mettez votre talent au service des entreprises</h2>
          <p className="texte">
            Rejoindre acesoirr, c&apos;est rencontrer des dirigeants qui ont des choses à montrer : un savoir-faire, des chantiers, des clients
            satisfaits. Vous transformez ce qu&apos;ils vivent chaque jour en contenus qui leur ramènent des clients.
          </p>
          <h2 className="titre-gauche">Des collaborations qui durent</h2>
          <p className="texte">
            Une entreprise qui publie régulièrement a besoin de vous chaque mois. Les avis laissés après chaque mission construisent votre
            réputation, et votre réputation vous amène les demandes suivantes.
          </p>
        </div>
      </section>

      <section className="section devenir-etapes">
        <div className="narrow">
          <h2 className="titre-centre">
            Comment devenir
            <br />
            <span className="rouge-gros">communicant acesoirr ?</span>
          </h2>
          {ETAPES.map(([n, t, d], i) => (
            <div key={n} className={`etape-alt${i % 2 ? ' gauche' : ''}`}>
              <span className="numero">{n}</span>
              <h3>{t}</h3>
              <p className="texte">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section devenir-confiance">
        <div className="narrow">
          <h2 className="titre-gauche">Nous sommes là pour vous</h2>
          <p className="texte">
            Quand on filme chez un client ou qu&apos;on travaille sur ses vidéos, la confiance compte. Vos coordonnées restent privées tant que
            vous n&apos;avez pas accepté, et vous gardez le contrôle de chaque mission.
          </p>
          <ul className="coches">
            <li>Des coordonnées personnelles protégées</li>
            <li>Des entreprises engagées : elles paient un Pass pour vous écrire</li>
            <li>Une annonce en ligne sans attente de validation</li>
            <li>Des avis laissés uniquement par vos vrais clients</li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="narrow">
          <h2 className="titre-gauche rouge">Votre argent, en direct</h2>
          {[
            ['💶', 'Définissez vos tarifs', 'C’est vous qui fixez votre prix. Celui affiché sur votre annonce est celui que vous avez choisi.'],
            ['🪙', 'Aucune commission', 'acesoirr ne prend rien sur vos prestations : ni sur le premier client, ni sur les suivants.'],
            ['🤝', 'Paiement direct', 'L’entreprise vous règle directement, selon les conditions que vous convenez ensemble.'],
          ].map(([i, t, d]) => (
            <div key={t} className="argent">
              <div className="argent-titre">
                <span aria-hidden="true">{i}</span>
                <h3>{t}</h3>
              </div>
              <p className="texte">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section fond-gris">
        <div className="narrow">
          <h2 className="titre-gauche">acesoirr, c&apos;est</h2>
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

      <section className="section">
        <div className="narrow">
          <div className="carte-liens rose">
            <h2>Des entreprises par ville</h2>
          </div>
          <div className="deux-colonnes">
            {VILLES.slice(0, 10).map(([v]) => (
              <Link key={v} href={`/recherche?ville=${encodeURIComponent(v)}`}>
                {v}
              </Link>
            ))}
          </div>
          <div className="carte-liens gris">
            <h2>Tous nos métiers</h2>
          </div>
          <div className="deux-colonnes">
            {METIERS.map((m) => (
              <Link key={m.id} href={`/recherche?metier=${m.id}`}>
                {metierLabel(m.id)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section fond-gris">
        <div className="narrow">
          <h2 className="titre-gauche">Les questions fréquentes</h2>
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
              Voir les conditions générales →
            </Link>
          </p>
        </div>
      </section>

      <div className="cta-collant">
        <Link href={hrefAnnonce} className="btn btn-big btn-block">
          {dejaCommunicant ? 'Gérer mon annonce' : 'Je crée mon annonce'}
        </Link>
      </div>
    </main>
  );
}
