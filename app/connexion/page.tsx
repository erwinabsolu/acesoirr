import { Suspense } from 'react';
import { Connexion } from '@/components/Auth';

export const metadata = { title: 'Connexion | acesoirr' };

export default function Page() {
  return (
    <main className="narrow tunnel">
      <Suspense>
        <Connexion />
      </Suspense>
    </main>
  );
}
