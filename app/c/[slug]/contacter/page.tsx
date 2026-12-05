import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Contacter } from '@/components/Contacter';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contacter un communicant | acesoirr' };

export default async function PageContacter({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user, profile } = await getSessionProfile();
  const { data: a } = await supabase
    .from('annonces')
    .select('id, slug, prenom, titre, photo_url, communicant_id')
    .eq('slug', slug)
    .eq('statut', 'publiee')
    .maybeSingle();
  if (!a) notFound();
  return (
    <main className="narrow tunnel">
      <Suspense>
      <Contacter
        annonce={{ slug: a.slug, prenom: a.prenom, titre: a.titre, photo_url: a.photo_url }}
        connecte={!!user}
        estLeCommunicant={user?.id === a.communicant_id}
        prenomUtilisateur={profile?.prenom ?? null}
      />
      </Suspense>
    </main>
  );
}
