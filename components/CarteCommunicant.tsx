import Link from 'next/link';
import { metierLabel } from '@/lib/constantes';

export type AnnonceCarte = {
  id: string;
  slug: string;
  prenom: string;
  titre: string;
  metiers: string[];
  ville: string | null;
  a_distance: boolean;
  tarif_min: number | null;
  photo_url: string | null;
  premier_echange_offert: boolean;
};

export type Note = { moyenne: number; nombre: number } | undefined;

export function CarteCommunicant({ a, note }: { a: AnnonceCarte; note?: Note }) {
  const lieu = [a.ville, a.a_distance ? 'à distance' : null].filter(Boolean).join(' · ');
  return (
    <Link href={`/c/${a.slug}`} className="carte">
      {a.photo_url ? (
        <img className="photo" src={a.photo_url} alt={`Photo de ${a.prenom}`} loading="lazy" />
      ) : (
        <div className="photo-vide" aria-hidden="true">
          {a.prenom.slice(0, 1).toUpperCase()}
        </div>
      )}
      <div className="corps">
        <div className="nom">{a.prenom}</div>
        <div className="meta">
          {a.metiers.map(metierLabel).join(', ')}
          {lieu ? ` · ${lieu}` : ''}
        </div>
        <div className="titre">{a.titre}</div>
        <div className="bas">
          <span className="prix">
            {a.tarif_min != null ? (
              <>
                dès <strong>{a.tarif_min} €</strong>
              </>
            ) : (
              <span className="muted">Tarif sur devis</span>
            )}
          </span>
          {note ? (
            <span className="note">
              <span className="etoile">★</span> {note.moyenne} <span className="muted">({note.nombre})</span>
            </span>
          ) : (
            <span className="muted small">Nouveau</span>
          )}
        </div>
        {a.premier_echange_offert && (
          <div>
            <span className="badge">1er échange offert</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export const CHAMPS_CARTE =
  'id, slug, prenom, titre, metiers, ville, a_distance, tarif_min, photo_url, premier_echange_offert';
