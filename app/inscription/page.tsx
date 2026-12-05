import { Suspense } from 'react';
import { Inscription } from '@/components/Auth';

export const metadata = { title: 'Inscription | acesoirr' };

export default function Page() {
  return (
    <main className="narrow tunnel">
      <Suspense>
        <Inscription />
      </Suspense>
    </main>
  );
}
