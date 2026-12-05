import type { Metadata } from 'next';
import Link from 'next/link';
import { getSessionProfile } from '@/lib/supabase/server';
import './globals.css';

export const metadata: Metadata = {
  title: 'acesoirr : trouve le communicant qui fait tes vidéos pour toi',
  description:
    'Tes vidéos dorment dans ton téléphone ? acesoirr te met en relation avec des vidéastes, monteurs et community managers qui les font pour toi.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.acesoirr.com'),
  icons: { icon: '/logo.webp' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getSessionProfile();
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <header className="header">
          <input type="checkbox" id="menu" className="menu-case" aria-label="Ouvrir le menu" />
          <div className="wrap">
            <Link href="/" className="logo" aria-label="acesoirr, accueil">
              <img src="/logo.webp" alt="acesoirr" width={1369} height={337} />
            </Link>
            <nav>
              <Link href="/recherche" className="masque-mobile">
                Trouver un communicant
              </Link>
              {profile?.role !== 'entreprise' && (
                <Link href="/devenir-communicant" className="masque-mobile">
                  Devenir communicant
                </Link>
              )}
              {user ? (
                <Link href="/espace" className="btn btn-ghost" style={{ padding: '10px 14px' }}>
                  Mon espace
                </Link>
              ) : (
                <Link href="/connexion" className="btn btn-ghost" style={{ padding: '10px 14px' }}>
                  Connexion
                </Link>
              )}
              <label htmlFor="menu" className="menu-bouton" aria-hidden="true">
                ☰
              </label>
            </nav>
          </div>
          <nav className="menu-mobile" aria-label="Menu">
            <a href="/recherche">Trouver un communicant</a>
            {profile?.role !== 'entreprise' && <a href="/devenir-communicant">Devenir communicant</a>}
            {user ? <a href="/espace">Mon espace</a> : <a href="/inscription">Créer un compte</a>}
          </nav>
        </header>
        {children}
        <footer className="pied">
          <div className="wrap">
            <div>
              <Link href="/recherche">Trouver un communicant</Link>
              <Link href="/devenir-communicant">Devenir communicant</Link>
              <Link href="/cgu">Conditions générales</Link>
            </div>
            <div>acesoirr</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
