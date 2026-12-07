'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconeRecherche } from '@/components/Icones';

// Masque l'en-tete et le pied dans le tunnel de contact, comme Superprof.
function dansTunnel(p: string) {
  return /^\/c\/[^/]+\/contacter/.test(p);
}

export function EnTete({ connecte, role }: { connecte: boolean; role: string | null }) {
  const p = usePathname() || '/';
  if (dansTunnel(p)) return null;
  const accueil = p === '/';
  const fiche = /^\/c\/[^/]+$/.test(p);
  return (
    <header className={fiche ? 'header header-fiche' : 'header'}>
      <input type="checkbox" id="menu" className="menu-case" aria-label="Ouvrir le menu" />
      <div className="wrap">
        <Link href="/" className="logo" aria-label="acesoirr, accueil">
          <img src="/logo.webp" alt="acesoirr" width={1369} height={337} />
        </Link>
        {!accueil && (
          <form action="/recherche" className="recherche-entete" role="search">
            <input name="q" placeholder="Votre secteur, ex : Automobile" aria-label="Rechercher un monteur" />
            <button type="submit" aria-label="Rechercher">
              <IconeRecherche size={20} />
            </button>
          </form>
        )}
        <div className="actions">
          {role !== 'entreprise' && (
            <Link href="/devenir-communicant" className="pill masque-mobile">
              Proposer mes services
            </Link>
          )}
          <Link href={connecte ? '/espace' : '/connexion'} className="pill">
            {connecte ? 'Mon espace' : 'Connexion'}
          </Link>
          <label htmlFor="menu" className="menu-bouton" aria-hidden="true">
            ☰
          </label>
        </div>
      </div>
      <div className="menu-mobile">
        <a href="/recherche">Voir les monteurs</a>
        {role !== 'entreprise' && <a href="/devenir-communicant">Devenir monteur</a>}
        {connecte ? <a href="/espace">Mon espace</a> : <a href="/inscription">Créer un compte</a>}
      </div>
    </header>
  );
}

export function Pied() {
  const p = usePathname() || '/';
  if (dansTunnel(p)) return null;
  return (
    <footer className="pied">
      <div className="wrap">
        <div>
          <Link href="/recherche">Voir les monteurs</Link>
          <Link href="/devenir-communicant">Devenir monteur</Link>
          <Link href="/cgu">Conditions générales</Link>
        </div>
        <div>acesoirr</div>
      </div>
    </footer>
  );
}
