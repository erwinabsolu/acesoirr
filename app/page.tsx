import Link from 'next/link';
import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { ICONES_METIERS, IconeEtoile } from '@/components/Icones';
import { METIERS, metierLabel } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { BarreFlottante } from '@/components/BarreFlottante';
import { SectionVerbatims } from '@/components/Verbatims';
import { createClient } from '@/lib/supabase/server';
import { VILLES_BELGIQUE, VILLES_FRANCE } from '@/lib/villes';

export const dynamic = 'force-dynamic';

export default async function Accueil() {
  const supabase = await createClient();
  const [{ data }, { count }] = await Promise.all([
    supabase.from('annonces').select(CHAMPS_CARTE).eq('statut', 'publiee').not('tarif_min', 'is', null).order('created_at', { ascending: false }).limit(6),
    supabase.from('annonces').select('id', { count: 'exact', head: true }).eq('statut', 'publiee').not('tarif_min', 'is', null),
  ]);
  const annonces = (data ?? []) as AnnonceCarte[];
  const notes = await notesPour(supabase, annonces.map((a) => a.id));
  const total = count ?? annonces.length;

  return (
    <main>
      <section className="hero-centre">
        <h1>Trouvez le communicant qui fait vos vidéos</h1>
        <div className="barre" id="barre-hero">
          <form action="/recherche" role="search">
            <label className="champ">
              <ICONES_METIERS.monteur size={24} />
              <input name="q" placeholder='Essayez "Monteur vidéo"' aria-label="Quel communicant cherchez-vous ?" />
            </label>
            <button className="btn" type="submit">
              Rechercher
            </button>
          </form>
        </div>
        <nav className="bande-metiers" aria-label="Métiers">
          {METIERS.map((m) => {
            const Icone = ICONES_METIERS[m.id];
            return (
              <Link key={m.id} href={`/recherche?metier=${m.id}`}>
                <Icone size={30} />
                {m.label}
              </Link>
            );
          })}
        </nav>
      </section>

      <SectionVerbatims />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap encarts-etapes">
          {[
            ['01', 'Choisissez', 'Parcourez les profils sans créer de compte. Comparez le prix, les avis et les réalisations, sur place ou à distance.', '/etape-choisissez.webp'],
            ['02', 'Échangez', 'Expliquez votre besoin : vos vidéos déjà tournées, votre métier, vos délais. Le communicant accepte et vous travaillez en direct.', '/etape-echangez.webp'],
            ['03', 'Publiez', 'Vos vidéos sortent enfin du téléphone. Le Pass entreprise vous ouvre tous les communicants, dans tous les métiers, pendant 1 mois.', '/etape-publiez.webp'],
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

      {annonces.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 className="section-titre">
              {total} communicant{total > 1 ? 's' : ''} prêt{total > 1 ? 's' : ''} à faire vos vidéos
              <span className="etoiles-rouges" aria-hidden="true">
                ★★★★★
              </span>
            </h2>
            <div className="grille">
              {annonces.map((a) => (
                <CarteCommunicant key={a.id} a={a} note={notes.get(a.id)} href={`/recherche?metier=${a.metiers[0] ?? ''}&premier=${a.slug}`} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="bloc-devenir">
            <img src="/devenir-communicant.webp" alt="Communicant en tournage chez une entreprise" />
            <div className="carte-texte">
              <h2>Vous aussi, devenez communicant acesoirr</h2>
              <p>Vous filmez, montez ou gérez des réseaux ? Des entreprises ont des vidéos qui attendent quelqu&apos;un comme vous.</p>
              <Link href="/devenir-communicant" className="btn btn-ink btn-big">
                En savoir plus <IconeEtoile size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 className="grand-titre">
            Communiquez,
            <br />
            explorez votre ville
          </h2>
          <div className="villes">
            {[
              { pays: 'France', villes: VILLES_FRANCE.slice(0, 5) },
              { pays: '\u00a0', villes: VILLES_FRANCE.slice(5) },
              { pays: 'Belgique', villes: VILLES_BELGIQUE },
            ].map(({ pays, villes }, col) => (
              <div key={col} className="colonne">
                <p className="pays-titre" aria-hidden={col === 1}>
                  {pays}
                </p>
                {villes.map(([ville, metiers]) => (
                  <div key={ville}>
                    <h3>{ville}</h3>
                    {metiers.map((m) => (
                      <Link key={m} href={`/recherche?metier=${m}&ville=${encodeURIComponent(ville)}`}>
                        {metierLabel(m)}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
      <BarreFlottante />
    </main>
  );
}
