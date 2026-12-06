import Link from 'next/link';
import { texteMetier } from '@/lib/constantes';
import { IconeEtoile } from '@/components/Icones';
import { metierLabel, prixAffiche } from '@/lib/constantes';

export type AnnonceCarte = {
  id: string;
  slug: string;
  prenom: string;
  titre: string;
  metiers: string[];
  ville: string | null;
  a_distance: boolean;
  se_deplace?: boolean;
  tarif_min: number | null;
  photo_url: string | null;
  premier_echange_offert: boolean;
};

export type Note = { moyenne: number; nombre: number } | undefined;

export function lieuAnnonce(a: { ville: string | null; a_distance: boolean; se_deplace?: boolean }) {
  const modes = [a.se_deplace !== false ? 'sur place' : null, a.a_distance ? 'à distance' : null].filter(Boolean).join(' & ');
  if (a.ville && modes) return `${a.ville} (${modes})`;
  return a.ville || (a.a_distance ? 'À distance' : '');
}

export function CarteCommunicant({ a, note, href }: { a: AnnonceCarte; note?: Note; href?: string }) {
  return (
    <Link href={href ?? `/c/${a.slug}`} className="carte">
      <div className="carte-image">
        {a.photo_url ? (
          <img src={a.photo_url} alt={`Photo de ${a.prenom}`} loading="lazy" />
        ) : (
          <span className="initiale" aria-hidden="true">
            {a.prenom.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="voile">
          <strong>{a.prenom}</strong>
          <span>{lieuAnnonce(a)}</span>
        </div>
      </div>
      <div className="ligne-note">
        {note ? (
          <span className="note">
            <IconeEtoile size={18} /> {note.moyenne}
            <span className="muted" style={{ fontWeight: 400 }}>
              ({note.nombre} avis)
            </span>
          </span>
        ) : (
          <span className="muted">Nouveau sur acesoirr</span>
        )}
      </div>
      <div className="descr">
        <b>{metierLabel(a.metiers[0] ?? '')} - </b>
        {a.titre}
      </div>
      <div className="prix">
        {prixAffiche(a.tarif_min, a.metiers)}
        {a.premier_echange_offert && <span className="offert"> · {texteMetier(a.metiers?.[0]).offre}</span>}
      </div>
    </Link>
  );
}

export const CHAMPS_CARTE =
  'id, slug, prenom, titre, metiers, ville, a_distance, se_deplace, tarif_min, photo_url, premier_echange_offert';
