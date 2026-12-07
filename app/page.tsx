import Link from 'next/link';
import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { ICONES_METIERS, IconeRecherche } from '@/components/Icones';
import { METIERS_IDS, SECTEURS } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { BarreFlottante } from '@/components/BarreFlottante';
import { SectionVerbatims } from '@/components/Verbatims';
import { createClient } from '@/lib/supabase/server';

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
          Des monteurs qui comprennent les vidéos de patrons s&apos;en occupent : <strong>réels verticaux, sous-titres et accroche en français</strong>.
        </p>
        <div className="hero-boite">
        <div className="barre" id="barre-hero">
          <form action="/recherche" role="search">
            <label className="champ">
              <ICONES_METIERS.monteur size={24} />
              <input name="q" placeholder="Votre secteur, ex : Automobile" aria-label="Qui cherchez-vous ?" />
            </label>
            <button className="btn" type="submit" aria-label="Rechercher">
              <IconeRecherche size={24} />
              <span className="btn-texte">Rechercher</span>
            </button>
          </form>
        </div>
        <nav className="bande-metiers bande-secteurs" aria-label="Votre secteur">
          {SECTEURS.map((s) => (
            <Link key={s} href={`/recherche?metier=monteur&secteur=${encodeURIComponent(s)}`}>
              {s}
            </Link>
          ))}
        </nav>
        </div>
      </section>

      {annonces.length > 0 && (
        <section className="section section-apres-hero">
          <div className="wrap">
            <h2 className="section-titre">
              {total} monteur{total > 1 ? 's' : ''} disponible{total > 1 ? 's' : ''}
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

      <BarreFlottante />
    </main>
  );
}
