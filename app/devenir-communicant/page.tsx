import Link from 'next/link';
import { METIERS, metierLabel } from '@/lib/constantes';
import { getSessionProfile } from '@/lib/supabase/server';
import { VILLES_BELGIQUE, VILLES_FRANCE } from '@/lib/villes';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Devenir communicant | acesoirr',
  description: 'Vidéaste, monteur, community manager : créez votre annonce gratuitement, sans commission. Des entreprises vous contactent directement.',
};

// Verbatims reels issus des entretiens avec des dirigeants (anonymises), avec leur contexte.
const VERBATIMS = [
  {
    qui: 'Dirigeant d’un atelier de covering automobile',
    contexte:
      'Il publie rarement, mais chaque vidéo lui fait du bouche-à-oreille. Un seul Reel tourné vite fait lui a apporté trois commandes. Pourtant, ses vidéos s’accumulent : entre ses semaines de 70 heures et sa famille, il ne trouve jamais le temps de les monter.',
    texte: 'J’ai eu trois commandes derrière. Mais je ne prends pas le temps de faire les montages.',
    besoin: 'Un monteur qui transforme ses vidéos de chantier en Reels chaque semaine.',
  },
  {
    qui: 'Dirigeant d’une entreprise de transport',
    contexte:
      'Il veut montrer que son métier n’est pas celui qu’on imagine, et donner envie aux jeunes de devenir chauffeurs : il peine à recruter. Il a déjà filmé des dizaines de vidéos sur le terrain, mais ne sait pas les monter. Aucune n’a été publiée.',
    texte: 'Ah ben j’en ai plein. Si, si, vraiment, j’en ai plein.',
    besoin: 'Un monteur et un community manager pour sortir ces vidéos et attirer des candidats.',
  },
  {
    qui: 'Coach sportif indépendant',
    contexte:
      'Il publie 4 à 5 Reels par semaine pour trouver des clients. Il les tourne lui-même, mais le montage lui prend 3 à 4 heures chaque semaine : autant d’heures de coaching qu’il ne facture pas.',
    texte: 'C’est vraiment les montages qui me prennent le plus de temps.',
    besoin: 'Un monteur pour récupérer ces heures et les passer avec ses clients.',
  },
  {
    qui: 'Dirigeant d’une entreprise de débosselage',
    contexte:
      'Depuis sept ans, tous ses clients viennent du bouche-à-oreille. Il sait que ça ne suffira plus pour grandir, mais il n’a jamais publié une vidéo et ne se sent pas à l’aise face caméra.',
    texte: 'Je sais qu’un jour ou l’autre, il faut que j’y passe.',
    besoin: 'Un vidéaste qui vient le filmer sur ses interventions et le met à l’aise.',
  },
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
  const { count } = await supabase.from('annonces').select('id', { count: 'exact', head: true }).eq('statut', 'publiee').not('tarif_min', 'is', null);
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
              En France et en Belgique, des artisans, des commerçants, des coachs et des transporteurs cherchent quelqu&apos;un pour filmer, monter et publier leurs vidéos.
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
          <p className="texte" style={{ textAlign: 'center', marginTop: 'calc(-1 * var(--s3))', marginBottom: 'var(--s4)' }}>
            Ce que nous ont raconté des dirigeants que nous avons rencontrés. C&apos;est pour eux que vous travaillerez.
          </p>
          <div className="pile">
            {VERBATIMS.map((v) => (
              <figure key={v.qui} className="temoignage">
                <figcaption>{v.qui}</figcaption>
                <p className="contexte">{v.contexte}</p>
                <blockquote>« {v.texte} »</blockquote>
                <p className="besoin">
                  <strong>Ce qu’il cherche :</strong> {v.besoin}
                </p>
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
            ['💶', 'Fixez votre prix', 'Un prix fixe par vidéo, affiché sur votre annonce. L’entreprise sait ce qu’elle paie avant de vous contacter : pas de devis, pas de négociation.'],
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
          {[
            ['France', VILLES_FRANCE],
            ['Belgique', VILLES_BELGIQUE],
          ].map(([pays, villes]) => (
            <div key={pays as string}>
              <p className="pays-titre" style={{ marginTop: 'var(--s4)' }}>
                {pays as string}
              </p>
              <div className="deux-colonnes">
                {(villes as typeof VILLES_FRANCE).map(([v]) => (
                  <Link key={v} href={`/recherche?ville=${encodeURIComponent(v)}`}>
                    {v}
                  </Link>
                ))}
              </div>
            </div>
          ))}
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
