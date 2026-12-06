import Link from 'next/link';
import { METIERS, metierLabel } from '@/lib/constantes';
import { getSessionProfile } from '@/lib/supabase/server';
import { VILLES_BELGIQUE, VILLES_FRANCE } from '@/lib/villes';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Monteur, vidéaste, CM : proposez vos services | acesoirr',
  description: 'Monteur, vidéaste, community manager : annonce gratuite, zéro commission. Les entreprises vous écrivent directement.',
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
  { q: 'C’est payant pour moi ?', r: 'Non. L’annonce est gratuite et on ne prend rien sur vos missions.' },
  {
    q: 'Comment les entreprises me trouvent ?',
    r: 'Elles cherchent par métier et par ville, voient votre prix, puis vous écrivent. Vous recevez le message par email et dans votre espace.',
  },
  { q: 'Quand est-ce que j’ai leur numéro ?', r: 'Dès que vous acceptez. Avant, personne ne voit votre téléphone ni votre email.' },
  {
    q: 'Qui me paie ?',
    r: 'L’entreprise, directement, au prix de votre annonce. De son côté, elle paie un Pass pour vous écrire : quand elle vous contacte, c’est sérieux.',
  },
];

const ETAPES = [
  ['01', 'Créez votre annonce', 'Votre métier, votre prix, une vraie photo et quelques réalisations. Dix minutes, et elle est en ligne.'],
  ['02', 'Posez vos règles', 'Sur place ou à distance, votre prix, premier montage, première vidéo ou premier échange offert ou pas. C’est vous qui voyez.'],
  ['03', 'Acceptez ou refusez', 'Une entreprise vous écrit avec son projet. Ça vous va, vous acceptez : vous avez son numéro et vous travaillez en direct.'],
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
          <h1>Monteur, vidéaste ou CM ? Des entreprises ont besoin de vous</h1>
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
              En France et en Belgique, des artisans, des coachs, des transporteurs ont des vidéos plein le téléphone. Ils savent que ça
              leur ramène des clients. Ils n&apos;ont juste pas le temps de les monter.
            </p>
            <p>Monteur, vidéaste, community manager : ce sont les 3 métiers qu&apos;ils cherchent.</p>
            <ul>
              <li>
                <span aria-hidden="true">🎬</span> Travaillez <strong>sur place ou à distance</strong>
              </li>
              <li>
                <span aria-hidden="true">💶</span> <strong>Votre prix</strong>, sans commission
              </li>
              <li>
                <span aria-hidden="true">🗓️</span> <strong>Vous choisissez</strong> vos missions
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="narrow">
          <h2 className="titre-centre">Ils ont des vidéos qui attendent</h2>
          <p className="texte" style={{ textAlign: 'center', marginTop: 'calc(-1 * var(--s3))', marginBottom: 'var(--s4)' }}>
            Ce que des dirigeants nous ont dit, en face. C&apos;est pour eux que vous allez travailler.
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
          <h2 className="titre-gauche">Leur métier, vos vidéos</h2>
          <p className="texte">
            Un carrossier, un coach, un transporteur : ils ont des chantiers, des clients contents, un vrai savoir-faire. Il leur manque
            quelqu&apos;un pour le montrer.
          </p>
          <h2 className="titre-gauche">Un client qui revient chaque mois</h2>
          <p className="texte">
            Une entreprise qui publie toutes les semaines a besoin de vous tous les mois. Chaque mission vous rapporte un avis, et les avis
            ramènent les demandes suivantes.
          </p>
        </div>
      </section>

      <section className="section devenir-etapes">
        <div className="narrow">
          <h2 className="titre-centre">
            Comment ça marche ?
            <br />
            <span className="rouge-gros">3 étapes</span>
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
          <h2 className="titre-gauche">Vos infos restent à vous</h2>
          <p className="texte">
            Personne ne voit votre numéro ni votre email tant que vous n&apos;avez pas dit oui.
          </p>
          <ul className="coches">
            <li>Numéro et email cachés jusqu&apos;à votre oui</li>
            <li>Des entreprises qui paient pour vous écrire : pas de curieux</li>
            <li>Annonce en ligne tout de suite</li>
            <li>Seuls vos vrais clients laissent un avis</li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="narrow">
          <h2 className="titre-gauche rouge">Votre argent, en direct</h2>
          {[
            ['💶', 'Votre prix', 'Par vidéo ou par mois, affiché sur votre annonce. L’entreprise sait ce qu’elle paie avant de vous écrire : pas de devis, pas de négociation.'],
            ['🪙', 'Zéro commission', 'On ne prend rien sur vos missions. Ni sur la première, ni sur les suivantes.'],
            ['🤝', 'Payé en direct', 'L’entreprise vous paie directement. Vous vous arrangez entre vous.'],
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
              <span>profil{nb > 1 ? 's' : ''} en ligne</span>
            </div>
            <div>
              <strong>{METIERS.length}</strong>
              <span>métiers : monteur, vidéaste, CM</span>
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
