import { redirect } from 'next/navigation';
import { AnnonceWizard } from '@/components/AnnonceWizard';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mon annonce | acesoirr' };

export default async function PageAnnonce() {
  const { supabase, user, profile } = await getSessionProfile();
  if (!user || !profile) redirect('/connexion?next=/espace/annonce');
  if (profile.role !== 'communicant') await supabase.from('profiles').update({ role: 'communicant' }).eq('id', user.id);
  const { data: annonce } = await supabase.from('annonces').select('*').eq('communicant_id', user.id).maybeSingle();
  return (
    <main className="narrow tunnel">
      <AnnonceWizard userId={user.id} prenom={profile.prenom || ''} telephone={profile.telephone || ''} existante={annonce} />
    </main>
  );
}
