import { texteMetier } from '@/lib/constantes';
import { IconeEtoile } from '@/components/Icones';
import { prixAffiche } from '@/lib/constantes';

export function CarteProf({
  prenom,
  photo,
  tarif,
  metiers,
  note,
  nbAvis,
  offert,
  prix = true,
}: {
  prenom: string;
  photo: string | null;
  tarif: number | null;
  metiers: string[];
  note: number | null;
  nbAvis: number;
  offert: boolean;
  prix?: boolean;
}) {
  return (
    <div className="carte-prof">
      <div className="photo-bloc">
        {photo ? <img className="photo" src={photo} alt={`Photo de ${prenom}`} /> : <div className="photo" />}
        {prix && tarif != null && <span className="prix-rond">{prixAffiche(tarif, metiers)}</span>}
      </div>
      <div className="nom">{prenom}</div>
      {note ? (
        <span className="etoiles-ligne" aria-label={`Noté ${note} sur 5`}>
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} style={{ opacity: i <= Math.round(note) ? 1 : 0.25 }}>
              <IconeEtoile size={22} />
            </span>
          ))}
          <span className="muted" style={{ marginLeft: 6 }}>
            ({nbAvis} avis)
          </span>
        </span>
      ) : (
        <span className="muted">Nouveau sur acesoirr</span>
      )}
      {offert && <span className="offert">{texteMetier(metiers?.[0]).offre}</span>}
    </div>
  );
}

export async function chargerCommunicant(supabase: any, slug: string) {
  const { data: a } = await supabase
    .from('annonces')
    .select('id, slug, prenom, titre, photo_url, tarif_min, metiers, premier_echange_offert, communicant_id')
    .eq('slug', slug)
    .eq('statut', 'publiee')
    .not('tarif_min', 'is', null)
    .overlaps('metiers', ['monteur', 'videaste'])
    .maybeSingle();
  if (!a) return null;
  const [{ data: avis }, { data: stats }] = await Promise.all([
    supabase.from('avis').select('note').eq('annonce_id', a.id),
    supabase.rpc('stats_annonce', { p_annonce: a.id }),
  ]);
  const notes = (avis ?? []).map((x: { note: number }) => x.note);
  const s = Array.isArray(stats) ? stats[0] : null;
  return {
    a,
    note: notes.length ? Math.round((notes.reduce((x: number, y: number) => x + y, 0) / notes.length) * 10) / 10 : null,
    nbAvis: notes.length,
    reponseH: s?.reponse_heures != null ? Number(s.reponse_heures) : null,
  };
}
