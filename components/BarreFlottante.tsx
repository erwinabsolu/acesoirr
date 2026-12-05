'use client';

import { useEffect, useState } from 'react';
import { IconeRecherche } from '@/components/Icones';

// Barre de recherche qui suit le defilement une fois la barre du hero sortie de l'ecran.
export function BarreFlottante({ cible = 'barre-hero' }: { cible?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById(cible);
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [cible]);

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
