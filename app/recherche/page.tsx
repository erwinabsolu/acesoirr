import Link from 'next/link';
import { SuivreAffichage } from '@/components/Analytics';
import { BarreFlottante } from '@/components/BarreFlottante';
import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { IconeEtoile } from '@/components/Icones';
import { LeadForm } from '@/components/LeadForm';
import { BlocDevenir, EtapesEncarts } from '@/components/Sections';
import { METIERS, METIERS_IDS, SECTEURS, metierLabel, slugify, uniteTarif } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type SP = Promise<{ q?: string; metier?: string; ville?: string; secteur?: string; distance?: string; tarif?: string; tri?: string; premier?: string }>;

// Recherche libre : "monteur", "videaste"... devient un metier quand c'est possible.
function metierDepuis(q: string) {
  const s = slugify(q);
  return METIERS.find((m) => s.includes(m.id) || s.includes(slugify(m.label)) || slugify(m.label).includes(s))?.id;
}

const PROMESSE: Record<string, string> = {
  videaste: 'pour filmer votre activité',
  monteur: 'pour monter les vidéos de votre téléphone',
};

const PLURIELS: Record<string, string> = {
  'Monteur vidéo': 'monteurs vidéo',
  Vidéaste: 'vidéastes',
  Profil: 'profils',
};

function pluriel(label: string, n: number) {
  return n <= 1 ? label.toLowerCase() : PLURIELS[label] ?? `${label.toLowerCase()}s`;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const m = sp.metier || (sp.q ? metierDepuis(sp.q) : undefined);
  return { title: `${m ? metierLabel(m) : 'Monteurs vidéo et vidéastes'}${sp.ville ? ` à ${sp.ville}` : ''} | acesoirr` };
}

export default async function Recherche({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const metier = sp.metier || (q ? metierDepuis(q) : undefined);
  const texteLibre = q && !metier ? q.replace(/[%,()]/g, '') : '';
  const supabase = await createClient();

  let req = supabase.from('annonces').select(CHAMPS_CARTE).eq('statut', 'publiee').not('tarif_min', 'is', null).overlaps('metiers', METIERS_IDS);
  if (metier) req = req.contains('metiers', [metier]);
  if (texteLibre) req = req.or(`titre.ilike.%${texteLibre}%,bio.ilike.%${texteLibre}%`);
  if (sp.secteur) req = req.contains('secteurs', [sp.secteur]);
  if (sp.distance === '1') req = req.eq('a_distance', true);
  const tarif = Number(sp.tarif);
  if (sp.tarif && Number.isFinite(tarif)) req = req.lte('tarif_min', tarif);
  const ville = (sp.ville || '').trim().replace(/[%,()]/g, '');
  if (ville) req = req.or(`ville.ilike.%${ville}%,a_distance.eq.true`);
  const { data } = await (sp.tri === 'prix' ? req.order('tarif_min', { ascending: true }) : req.order('created_at', { ascending: false })).limit(60);
  let annonces = (data ?? []) as AnnonceCarte[];
  if (sp.premier) {
    const i = annonces.findIndex((a) => a.slug === sp.premier);
    if (i > 0) annonces = [annonces[i], ...annonces.slice(0, i), ...annonces.slice(i + 1)];
  }
  const notes = await notesPour(supabase, annonces.map((a) => a.id));
  let somme = 0;
  let nbAvis = 0;
  notes.forEach((x) => {
    somme += x.moyenne * x.nombre;
    nbAvis += x.nombre;
  });
  const noteGlobale = nbAvis ? Math.round((somme / nbAvis) * 10) / 10 : null;

  const label = metier ? metierLabel(metier) : 'Profil';
  const n = annonces.length;
  const lieu = ville ? ` à ${ville}` : '';

  return (
    <main className="page-liste">
      <section className="hero-liste">
        <div className="wrap">
          <h1>
            {metier ? label : 'Monteurs vidéo et vidéastes'}
            {lieu}
            {n > 0 ? ` : ${n} ${pluriel(label, n)} ${metier ? PROMESSE[metier] ?? '' : 'pour vos vidéos'}` : ''}
          </h1>
          <figure className="citation-liste">
            <blockquote>« Pour les montages vidéo, je ne connais personne. »</blockquote>
            <figcaption>Artisan, covering automobile</figcaption>
          </figure>
          <ul>
            <li>
              <span aria-hidden="true">💶</span>
              <span>Prix affiché, pas de devis</span>
            </li>
            {n > 0 && (
              <li>
                <span aria-hidden="true">🎬</span>
                <span>
                  {n} {pluriel(label, n)} disponible{n > 1 ? 's' : ''}
                </span>
              </li>
            )}
            <li>
              <span aria-hidden="true">📱</span>
              <span>Vos vidéos prêtes à publier</span>
            </li>
          </ul>
        </div>
      </section>

      <div className="carte-avis-global">
        <div>
          {noteGlobale ? (
            <>
              <div>
                <strong>{noteGlobale >= 4.5 ? 'Excellent' : noteGlobale >= 4 ? 'Très bien' : 'Bien'}</strong> ({String(noteGlobale).replace('.', ',')}){' '}
                <span className="etoiles-ligne">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} style={{ opacity: i <= Math.round(noteGlobale) ? 1 : 0.25 }}>
                      <IconeEtoile size={24} />
                    </span>
                  ))}
                </span>
              </div>
              <div>
                <strong>{nbAvis}</strong> avis d&apos;entreprises
              </div>
            </>
          ) : (
            <>
              <div>
                <strong>Prélevé seulement</strong> quand quelqu&apos;un accepte
              </div>
              <div className="muted" style={{ fontSize: 17 }}>
                Pass entreprise sans engagement, résiliable à tout moment
              </div>
            </>
          )}
        </div>
      </div>

      <div className="wrap">
        <nav className="fil-ariane" aria-label="Fil d'Ariane">
          <Link href="/">acesoirr</Link>
          <span aria-hidden="true">›</span>
          <Link href="/recherche">Vidéo & réseaux</Link>
          {metier && (
            <>
              <span aria-hidden="true">›</span>
              <span>{label}</span>
            </>
          )}
        </nav>

        <input type="checkbox" id="voir-filtres" className="filtres-case" aria-label="Afficher les filtres" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <h2 className="titre-liste">
            {n > 0 ? `Les ${pluriel(label, 2)}${lieu} : sur place, chez vous ou à distance` : `Les premiers ${pluriel(label, 2)}${lieu} arrivent`}
          </h2>
          <label htmlFor="voir-filtres" className="pill" style={{ cursor: 'pointer', flex: 'none' }}>
            Filtres
          </label>
        </div>
        <form className="filtres" method="get">
          <input type="hidden" name="metier" value={metier || ''} />
          <input type="hidden" name="ville" value={ville} />
          <div className="field">
            <label htmlFor="f-secteur">Connaît mon secteur</label>
            <select id="f-secteur" className="select" name="secteur" defaultValue={sp.secteur || ''}>
              <option value="">Peu importe</option>
              {SECTEURS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-tarif">Prix maximum</label>
            <select id="f-tarif" className="select" name="tarif" defaultValue={sp.tarif || ''}>
              <option value="">Peu importe</option>
              {[50, 100, 200, 500, 1000].map((t) => (
                <option key={t} value={t}>
                  {t} €/{uniteTarif(metier ? [metier] : [])}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-tri">Trier par</label>
            <select id="f-tri" className="select" name="tri" defaultValue={sp.tri || ''}>
              <option value="">Les plus récents</option>
              <option value="prix">Prix croissant</option>
            </select>
          </div>
          <label className="check" style={{ paddingBottom: 16 }}>
            <input type="checkbox" name="distance" value="1" defaultChecked={sp.distance === '1'} /> À distance
          </label>
          <button className="btn" type="submit">
            Appliquer
          </button>
        </form>

        {annonces.length ? (
          <div className="grille">
            {annonces.map((a) => (
              <CarteCommunicant key={a.id} a={a} note={notes.get(a.id)} />
            ))}
          </div>
        ) : (
          <div className="vide stack">
            <h2 style={{ fontSize: 26 }}>Personne ici pour l&apos;instant.</h2>
            <p className="muted">Pas encore de profil ici. Laissez votre besoin : on vous prévient dès qu&apos;il y en a un.</p>
            <LeadForm metier={metier || ''} ville={ville} />
          </div>
        )}
      </div>
      <div style={{ marginTop: 56 }}>
        <EtapesEncarts />
        <BlocDevenir />
      </div>
      <SuivreAffichage evenement="recherche" proprietes={{ metier: metier || null, ville: ville || null, texte: q || null, resultats: n }} />
      <BarreFlottante metier={metier || ''} toujours />
    </main>
  );
}
