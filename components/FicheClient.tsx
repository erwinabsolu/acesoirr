'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconeChevron, IconeRetour } from '@/components/Icones';

export function BoutonRetour() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rond-blanc"
      aria-label="Retour"
      onClick={() => (window.history.length > 1 ? router.back() : router.push('/recherche'))}
    >
      <IconeRetour size={22} />
    </button>
  );
}

// Texte coupe apres quelques lignes, lu en entier dans un panneau qui monte du bas (comme Superprof).
export function TexteVoirPlus({ titre, texte }: { titre: string; texte: string }) {
  const [ouvert, setOuvert] = useState(false);
  const long = texte.length > 320 || texte.split('\n').length > 6;
  useEffect(() => {
    if (!ouvert) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [ouvert]);
  return (
    <>
      <p className={`fiche-texte${long ? ' coupe' : ''}`}>{texte}</p>
      {long && (
        <button type="button" className="voir-plus" onClick={() => setOuvert(true)}>
          Voir plus <IconeChevron size={22} />
        </button>
      )}
      {ouvert &&
        createPortal(
          <div className="feuille-fond" onClick={() => setOuvert(false)}>
            <div className="feuille" role="dialog" aria-modal="true" aria-label={titre} onClick={(e) => e.stopPropagation()}>
              <div className="feuille-tete">
                <h2>{titre}</h2>
                <button type="button" className="fermer-rond" onClick={() => setOuvert(false)} aria-label="Fermer">
                  ✕
                </button>
              </div>
              <p className="fiche-texte">{texte}</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
