// Tirés des entretiens. Les citations sont mot pour mot ; le contexte est hors guillemets.
// Pas de nom : seulement le métier.
export const VERBATIMS = [
  {
    chiffre: '3 commandes',
    contexte: 'Après un seul réel publié.',
    phrase: 'Trois commandes après un seul réel publié.',
    citation: 'J’ai eu trois commandes derrière.',
    qui: 'Artisan, covering automobile',
  },
  {
    chiffre: '3 à 4 h',
    contexte: 'De montage chaque semaine, à la place de séances de coaching facturées.',
    phrase: '3 à 4 h de montage chaque semaine, à la place de séances de coaching facturées.',
    citation: null,
    qui: 'Coach',
  },
  {
    chiffre: '5 vidéos',
    contexte: 'Tournées, puis jamais publiées.',
    phrase: 'Cinq vidéos tournées, puis jamais publiées.',
    citation: 'J’en ai fait cinq et je les ai toutes montées, je les ai toutes programmées et je les ai toutes supprimées.',
    qui: 'Dirigeant, publicité en ligne',
  },
  {
    chiffre: '7 ans',
    contexte: 'Uniquement au bouche-à-oreille.',
    phrase: 'Sept ans uniquement au bouche-à-oreille.',
    citation: 'Le bouche-à-oreille, c’est bien, mais tu ne peux pas avancer à la vitesse que tu voudrais.',
    qui: 'Dirigeant, débosselage sans peinture',
  },
];

type Verbatim = (typeof VERBATIMS)[number];

export function Encart({ v }: { v: Verbatim }) {
  return (
    <figure className="encart">
      <span className="encart-chiffre">{v.chiffre}</span>
      <p className="encart-contexte">{v.contexte}</p>
      {v.citation && <blockquote>« {v.citation} »</blockquote>}
      <figcaption>{v.qui}</figcaption>
    </figure>
  );
}

// Format carte Superprof : en-tete (pastille + qui), texte, pastille blanche en bas. Jaune / vert en alternance.
export function SectionVerbatims() {
  return (
    <section className="section section-temoins">
      <div className="wrap">
        <h2 className="temoins-titre">Le manque à gagner</h2>
        <p className="temoins-sous">
          Une vidéo qui dort dans le téléphone, <strong>c’est un client qui ne vient pas</strong>
        </p>
      </div>
      <div className="temoins">
        {VERBATIMS.map((v, i) => {
          const [role, secteur] = v.qui.split(', ');
          return (
            <figure key={v.chiffre} className={`temoin ${i % 2 ? 'vert' : 'jaune'}`}>
              <figcaption className="temoin-tete">
                <span className="temoin-rond" aria-hidden="true">
                  {role.slice(0, 1)}
                </span>
                <span>
                  <strong>{role}</strong>
                  {secteur && <span>{secteur.charAt(0).toUpperCase() + secteur.slice(1)}</span>}
                </span>
              </figcaption>
              <p className="temoin-texte">
                {v.phrase}
                {v.citation && <> « {v.citation} »</>}
              </p>
              <span className="temoin-pastille">{v.chiffre}</span>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
