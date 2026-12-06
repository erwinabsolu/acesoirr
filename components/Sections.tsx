import Link from 'next/link';
import { IconeEtoile } from '@/components/Icones';

// Comment ca marche, en 3 encarts.
export function EtapesEncarts() {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="wrap encarts-etapes">
        {[
          ['01', 'Choisissez', 'Regardez les profils, sans compte. Le prix est affiché, les avis aussi. Vous choisissez.', '/etape-choisissez.webp'],
          ['02', 'Échangez', 'Dites-lui ce que vous avez : des vidéos dans le téléphone, votre métier, vos délais. S’il dit oui, vous avez son numéro.', '/etape-echangez.webp'],
          ['03', 'Publiez', 'Vos vidéos sortent enfin du téléphone. Avec le Pass, vous écrivez à qui vous voulez pendant 1 mois.', '/etape-publiez.webp'],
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

// Encart pour recruter des monteurs, videastes et CM.
export function BlocDevenir() {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="bloc-devenir">
          <img src="/devenir-communicant.webp" alt="Tournage chez une entreprise" />
          <div className="carte-texte">
            <h2>Vous êtes monteur, vidéaste ou CM ?</h2>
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
