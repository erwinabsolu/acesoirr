import { CarteCommunicant, CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { LeadForm } from '@/components/LeadForm';
import { METIERS, SECTEURS, metierLabel } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Trouver un communicant | acesoirr' };

type SP = Promise<{ metier?: string; ville?: string; secteur?: string; distance?: string; tarif?: string }>;

export default async function Recherche({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const supabase = await createClient();
  let q = supabase.from('annonces').select(CHAMPS_CARTE).eq('statut', 'publiee');
  if (sp.metier) q = q.contains('metiers', [sp.metier]);
  if (sp.secteur) q = q.contains('secteurs', [sp.secteur]);
  if (sp.distance === '1') q = q.eq('a_distance', true);
  const tarif = Number(sp.tarif);
  if (sp.tarif && Number.isFinite(tarif)) q = q.lte('tarif_min', tarif);
  const ville = (sp.ville || '').trim().replace(/[%,()]/g, '');
  if (ville) q = q.or(`ville.ilike.%${ville}%,a_distance.eq.true`);
  const { data } = await q.order('created_at', { ascending: false }).limit(60);
  const annonces = (data ?? []) as AnnonceCarte[];
  const notes = await notesPour(supabase, annonces.map((a) => a.id));

  const titre = sp.metier ? metierLabel(sp.metier) : 'Communicants';
  return (
    <main className="page-recherche">
      <div className="wrap">
        <h1 style={{ fontSize: 'clamp(28px,4vw,40px)' }}>
          {titre}
          {ville ? ` à ${ville}` : ''}
        </h1>
        <p className="muted" style={{ marginTop: 6 }}>
          {annonces.length ? `${annonces.length} profil${annonces.length > 1 ? 's' : ''}` : 'Aucun profil'}
          {ville && annonces.length ? ', dont ceux qui travaillent à distance' : ''}
        </p>

        <input type="checkbox" id="voir-filtres" className="filtres-case" aria-label="Afficher les filtres" />
        <label htmlFor="voir-filtres" className="btn btn-ghost filtres-bouton" aria-hidden="true">
          Filtres
        </label>
        <form className="filtres" method="get">
          <div className="field">
            <label htmlFor="f-metier">Métier</label>
            <select id="f-metier" className="select" name="metier" defaultValue={sp.metier || ''}>
              <option value="">Tous</option>
              {METIERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-ville">Ville</label>
            <input id="f-ville" className="input" name="ville" defaultValue={sp.ville || ''} />
          </div>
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
          <label className="check" style={{ paddingBottom: 14 }}>
            <input type="checkbox" name="distance" value="1" defaultChecked={sp.distance === '1'} /> À distance
          </label>
          <button className="btn" type="submit">
            Filtrer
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
            <p className="muted">Laisse ton besoin&nbsp;: on te prévient dès qu&apos;un communicant correspond.</p>
            <LeadForm metier={sp.metier || ''} ville={ville} />
          </div>
        )}
      </div>
    </main>
  );
}
