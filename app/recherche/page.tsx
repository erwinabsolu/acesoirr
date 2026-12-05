import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { IconeCheck, IconeLieu, ICONES_METIERS } from '@/components/Icones';
import { LeadForm } from '@/components/LeadForm';
import { METIERS, SECTEURS, metierLabel, slugify } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { BarreFlottante } from '@/components/BarreFlottante';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type SP = Promise<{ q?: string; metier?: string; ville?: string; secteur?: string; distance?: string; tarif?: string }>;

// Recherche libre : "monteur", "videaste"... devient un metier quand c'est possible.
function metierDepuis(q: string) {
  const s = slugify(q);
  return METIERS.find((m) => s.includes(m.id) || s.includes(slugify(m.label)) || slugify(m.label).includes(s))?.id;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const m = sp.metier || (sp.q ? metierDepuis(sp.q) : undefined);
  return { title: `${m ? metierLabel(m) : 'Communicant'}${sp.ville ? ` à ${sp.ville}` : ''} | acesoirr` };
}

export default async function Recherche({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const metier = sp.metier || (q ? metierDepuis(q) : undefined);
  const texteLibre = q && !metier ? q.replace(/[%,()]/g, '') : '';
  const supabase = await createClient();

  let req = supabase.from('annonces').select(CHAMPS_CARTE).eq('statut', 'publiee');
  if (metier) req = req.contains('metiers', [metier]);
  if (texteLibre) req = req.or(`titre.ilike.%${texteLibre}%,bio.ilike.%${texteLibre}%`);
  if (sp.secteur) req = req.contains('secteurs', [sp.secteur]);
  if (sp.distance === '1') req = req.eq('a_distance', true);
  const tarif = Number(sp.tarif);
  if (sp.tarif && Number.isFinite(tarif)) req = req.lte('tarif_min', tarif);
  const ville = (sp.ville || '').trim().replace(/[%,()]/g, '');
  if (ville) req = req.or(`ville.ilike.%${ville}%,a_distance.eq.true`);
  const { data } = await req.order('created_at', { ascending: false }).limit(60);
  const annonces = (data ?? []) as AnnonceCarte[];
  const notes = await notesPour(supabase, annonces.map((a) => a.id));
  const photos = annonces.filter((a) => a.photo_url).map((a) => a.photo_url as string);
  const nom = metier ? metierLabel(metier).toLowerCase() : 'communicant';
  const Icone = ICONES_METIERS[metier || 'monteur'];

  return (
    <main>
      <section className="hero-metier">
        <div className="wrap">
          <div>
            <h1>
              Trouvez le {nom} parfait aujourd&apos;hui{ville ? ` à ${ville}` : ''}
            </h1>
            <ul className="puces">
              <li>
                <IconeCheck size={22} /> Des communicants qui connaissent votre secteur
              </li>
              <li>
                <IconeCheck size={22} /> Comparez, choisissez et contactez en quelques minutes
              </li>
              <li>
                <IconeCheck size={22} /> Vos vidéos tournées enfin montées et publiées
              </li>
            </ul>
            <div className="barre" id="barre-hero">
              <form action="/recherche" role="search">
                <label className="champ">
                  <Icone size={24} />
                  <select name="metier" defaultValue={metier || ''} aria-label="Métier">
                    <option value="">Tous les métiers</option>
                    {METIERS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="champ">
                  <IconeLieu size={24} />
                  <input name="ville" defaultValue={ville} placeholder="Ville" aria-label="Ville" />
                </label>
                <button className="btn" type="submit">
                  Rechercher
                </button>
              </form>
            </div>
            {annonces.length > 0 && (
              <div className="preuve">
                <div className="avatars">
                  {photos.slice(0, 4).map((p) => (
                    <img key={p} src={p} alt="" />
                  ))}
                  <span className="vous">+ vous</span>
                </div>
                <span>
                  <strong>
                    {annonces.length} communicant{annonces.length > 1 ? 's' : ''}
                  </strong>{' '}
                  disponible{annonces.length > 1 ? 's' : ''} pour votre projet
                </span>
              </div>
            )}
          </div>
          {photos.length >= 3 && (
            <div className="arches" aria-hidden="true">
              {photos.slice(0, 3).map((p) => (
                <img key={p} src={p} alt="" />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="resultats">
        <div className="wrap">
          <input type="checkbox" id="voir-filtres" className="filtres-case" aria-label="Afficher les filtres" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 className="section-titre" style={{ margin: 0 }}>
              {annonces.length ? `${annonces.length} profil${annonces.length > 1 ? 's' : ''}` : 'Aucun profil pour le moment'}
            </h2>
            <label htmlFor="voir-filtres" className="pill" style={{ cursor: 'pointer' }}>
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
              <label htmlFor="f-tarif">Tarif maximum</label>
              <select id="f-tarif" className="select" name="tarif" defaultValue={sp.tarif || ''}>
                <option value="">Peu importe</option>
                {[50, 100, 200, 500, 1000].map((t) => (
                  <option key={t} value={t}>
                    {t} €
                  </option>
                ))}
              </select>
            </div>
            <label className="check" style={{ paddingBottom: 16 }}>
              <input type="checkbox" name="distance" value="1" defaultChecked={sp.distance === '1'} /> À distance
            </label>
            <button className="btn" type="submit">
              Appliquer
            </button>
          </form>

          <div style={{ marginTop: 28 }}>
            {annonces.length ? (
              <div className="grille">
                {annonces.map((a) => (
                  <CarteCommunicant key={a.id} a={a} note={notes.get(a.id)} />
                ))}
              </div>
            ) : (
              <div className="vide stack">
                <h2 style={{ fontSize: 26 }}>Personne ici pour l&apos;instant.</h2>
                <p className="muted">Laissez votre besoin : on vous prévient dès qu&apos;un communicant correspond.</p>
                <LeadForm metier={metier || ''} ville={ville} />
              </div>
            )}
          </div>
        </div>
      </section>
      <BarreFlottante />
    </main>
  );
}
