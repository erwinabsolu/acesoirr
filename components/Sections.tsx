import Link from 'next/link';
import { IconeEtoile } from '@/components/Icones';

// Comment ca marche, en 3 encarts.
export function EtapesEncarts() {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="wrap encarts-etapes">
        {[
          ['01', 'Choisissez', 'Un monteur ou un vidéaste près de chez vous. Prix affiché par vidéo, avis visibles, pas de devis.', '/etape-choisissez.webp'],
          ['02', 'Écrivez-lui', 'Dites-lui ce que vous avez dans le téléphone et ce qui vous bloque. S’il accepte, vous avez son numéro et vous en parlez directement.', '/etape-echangez.webp'],
          ['03', 'Publiez', 'Vos vidéos sortent enfin du téléphone. Le format, le rythme, le prix : vous voyez tout directement avec lui.', '/etape-publiez.webp'],
        ].map(([n, t, d, img]) => (
          <div key={n} className="encart-etape">
            <span className="encart-etape-num">{n}</span>
            <h2>{t}</h2>
            <p>{d}</p>
            <img src={img} alt="" loading="lazy" className={n === '01' ? 'contain' : undefined} />
          </div>
        ))}
      </div>
    </section>
  );
}

// Encart pour recruter des monteurs et videastes.
export function BlocDevenir() {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="bloc-devenir">
          <img src="/devenir-communicant.webp" alt="Tournage chez une entreprise" />
          <div className="carte-texte">
            <h2>Vous êtes monteur ou vidéaste ?</h2>
            <p>Des entreprises ont des vidéos plein le téléphone. Elles cherchent quelqu&apos;un comme vous.</p>
            <Link href="/devenir-communicant" className="btn btn-ink btn-big">
              En savoir plus <IconeEtoile size={20} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Le dirigeant doit se reconnaitre : sa situation, ses mots, et qui la regle.
export function SectionReconnaissez() {
  return (
    <section className="section section-reconnaissez">
      <div className="wrap">
        <h2 className="section-titre">Vous vous reconnaissez ?</h2>
        <div className="reconnaissez">
          <Link href="/recherche?metier=monteur" className="reco-carte">
            <p className="reco-situation">Vous avez les vidéos, mais vous n&apos;avez jamais le temps de les monter.</p>
            <blockquote>« Ah ben j&apos;en ai plein. Si, si, vraiment, j&apos;en ai plein. »</blockquote>
            <span className="reco-solution">Un monteur les monte pour vous →</span>
          </Link>
          <Link href="/recherche?metier=videaste" className="reco-carte">
            <p className="reco-situation">Vous n&apos;arrivez pas à bien filmer votre travail.</p>
            <blockquote>« Je n&apos;ai pas le bon angle, pas la bonne lumière. »</blockquote>
            <span className="reco-solution">Un vidéaste vient filmer chez vous →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
