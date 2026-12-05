import { Suspense } from 'react';
import { NouveauMotDePasse } from '@/components/Auth';

export const metadata = { title: 'Nouveau mot de passe | acesoirr' };

export default function Page() {
  return (
    <main className="narrow tunnel">
      <Suspense>
        <NouveauMotDePasse />
      </Suspense>
    </main>
  );
}
