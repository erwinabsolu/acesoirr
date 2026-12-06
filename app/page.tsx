import Link from 'next/link';
import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { ICONES_METIERS, IconeRecherche } from '@/components/Icones';
import { METIERS, METIERS_IDS, metierLabel } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { BarreFlottante } from '@/components/BarreFlottante';
import { SectionVerbatims } from '@/components/Verbatims';
import { SectionReconnaissez } from '@/components/Sections';
import { createClient } from '@/lib/supabase/server';
import { VILLES_BELGIQUE, VILLES_FRANCE } from '@/lib/villes';

export const dynamic = 'force-dynamic';

export default async function Accueil() {
  const supabase = await createClient();
  const [{ data }, { count }] = await Promise.all([
    supabase.from('annonces').select(CHAMPS_CARTE).eq('statut', 'publiee').not('tarif_min', 'is', null).overlaps('metiers', METIERS_IDS).order('created_at', { ascending: false }).limit(6),
    supabase.from('annonces').select('id', { count: 'exact', head: true }).eq('statut', 'publiee').not('tarif_min', 'is', null).overlaps('metiers', METIERS_IDS),
  ]);
  const annonces = (data ?? []) as AnnonceCarte[];
  const notes = await notesPour(supabase, annonces.map((a) => a.id));
  const total = count ?? annonces.length;

  return (
    <main>
      <section className="hero-centre">
        <h1>Vos vidéos dorment dans votre téléphone ?</h1>
        <p className="hero-sous">
          Un <strong>monteur</strong> ou un <strong>vidéaste</strong> près de chez vous s&apos;en occupe. Prix affiché, sans devis.
        </p>
        <figure className="citation-hero">
          <blockquote>« Je manque de temps, je laisse tomber, je dis : on verra. »</blockquote>
          <figcaption>Artisan, covering automobile</figcaption>
        </figure>
        <div className="hero-boite">
        <div className="barre" id="barre-hero">
          <form action="/recherche" role="search">
            <label className="champ">
              <ICONES_METIERS.monteur size={24} />
              <input name="q" placeholder='Essayez "Monteur vidéo"' aria-label="Qui cherchez-vous ?" />
            </label>
            <button className="btn" type="submit" aria-label="Rechercher">
              <IconeRecherche size={24} />
              <span className="btn-texte">Rechercher</span>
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
        </div>
      </section>

      <SectionReconnaissez />

      {annonces.length > 0 && (
        <section className="section section-apres-hero">
          <div className="wrap">
            <h2 className="section-titre">
              {total} profil{total > 1 ? 's' : ''} disponible{total > 1 ? 's' : ''}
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

      <SectionVerbatims />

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
