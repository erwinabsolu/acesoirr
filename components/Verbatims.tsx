// Tirés des entretiens. Les citations sont mot pour mot ; le contexte est hors guillemets.
// Pas de nom : seulement le métier.
export const VERBATIMS = [
  {
    chiffre: '3 commandes',
    contexte: 'Après un seul réel publié.',
    citation: 'J’ai eu trois commandes derrière.',
    qui: 'Artisan, covering automobile',
  },
  {
    chiffre: '3 à 4 h',
    contexte: 'De montage chaque semaine, à la place de séances de coaching facturées.',
    citation: null,
    qui: 'Coach',
  },
  {
    chiffre: '5 vidéos',
    contexte: 'Tournées, puis jamais publiées.',
    citation: 'J’en ai fait cinq et je les ai toutes montées, je les ai toutes programmées et je les ai toutes supprimées.',
    qui: 'Dirigeant, publicité en ligne',
  },
  {
    chiffre: '7 ans',
    contexte: 'Uniquement au bouche-à-oreille.',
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

// Format carte Superprof : carrousel, cartes jaune / vert en alternance, pastille en bas.
export function SectionVerbatims() {
  return (
    <section className="section section-temoins">
      <div className="wrap">
        <h2 className="section-titre">Une vidéo qui dort dans le téléphone, c’est un client qui ne vient pas</h2>
        <div className="temoins">
          {VERBATIMS.map((v, i) => (
            <figure key={v.chiffre} className={`temoin ${i % 2 ? 'vert' : 'jaune'}`}>
              <strong className="temoin-chiffre">{v.chiffre}</strong>
              <p className="temoin-texte">
                {v.contexte}
                {v.citation && <> « {v.citation} »</>}
              </p>
              <figcaption className="temoin-pastille">{v.qui}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
