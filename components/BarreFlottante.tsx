'use client';

import { useEffect, useState } from 'react';
import { IconeLieu, IconeRecherche } from '@/components/Icones';

// Barre de recherche flottante.
// - Accueil : apparait quand la barre du hero sort de l'ecran.
// - Page metier : toujours visible, demande "Où cherchez-vous ?".
export function BarreFlottante({ cible = 'barre-hero', metier, toujours = false }: { cible?: string; metier?: string; toujours?: boolean }) {
  const [visible, setVisible] = useState(toujours);

  useEffect(() => {
    if (toujours) return;
    const el = document.getElementById(cible);
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [cible, toujours]);

  if (metier)
    return (
      <div className="barre-flottante barre-ou visible">
        <form action="/recherche" role="search">
          <input type="hidden" name="metier" value={metier} />
          <IconeLieu size={26} />
          <input name="ville" placeholder="Où cherchez-vous ?" aria-label="Ville" />
          <button type="submit" aria-label="Rechercher">
            <IconeRecherche size={26} />
          </button>
        </form>
      </div>
    );

  return (
    <div className={`barre-flottante${visible ? ' visible' : ''}`} aria-hidden={!visible}>
      <form action="/recherche" role="search">
        <input name="q" placeholder="Quel communicant ?" aria-label="Quel communicant cherchez-vous ?" tabIndex={visible ? 0 : -1} />
        <button type="submit" aria-label="Rechercher" tabIndex={visible ? 0 : -1}>
          <IconeRecherche size={26} />
        </button>
      </form>
    </div>
  );
}
