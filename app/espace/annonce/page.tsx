import { redirect } from 'next/navigation';
import { AnnonceWizard } from '@/components/AnnonceWizard';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mon annonce | acesoirr' };

export default async function PageAnnonce({ searchParams }: { searchParams: Promise<{ etape?: string }> }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getSessionProfile();
  if (!user || !profile) redirect('/connexion?next=/espace/annonce');
  if (profile.role !== 'communicant') await supabase.from('profiles').update({ role: 'communicant' }).eq('id', user.id);
  const [{ data: annonce }, { data: liens }] = await Promise.all([
    supabase.from('annonces').select('*').eq('communicant_id', user.id).maybeSingle(),
    supabase.from('annonces_liens').select('liens').eq('communicant_id', user.id).maybeSingle(),
  ]);
  return (
    <main className="narrow tunnel">
      <AnnonceWizard userId={user.id} prenom={profile.prenom || ''} telephone={profile.telephone || ''} existante={annonce}
        liensInitiaux={liens?.liens ?? []}
        etapeInitiale={sp.etape ? Number(sp.etape) - 1 || 0 : 0} />
    </main>
  );
}
