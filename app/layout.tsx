import type { Metadata } from 'next';
import { Analytics } from '@/components/Analytics';
import { EnTete, Pied } from '@/components/EnTete';
import { getSessionProfile } from '@/lib/supabase/server';
import './globals.css';

export const metadata: Metadata = {
  title: 'acesoirr : vos vidéos dorment dans votre téléphone ? Trouvez qui les publie',
  description:
    'Vos vidéos dorment dans votre téléphone ? Des monteurs qui comprennent les vidéos de patrons les montent pour vous : réels verticaux, sous-titres et accroche en français.',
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
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Analytics userId={user?.id ?? null} role={profile?.role ?? null} />
        <EnTete connecte={!!user} role={profile?.role ?? null} />
        {children}
        <Pied />
      </body>
    </html>
  );
}
