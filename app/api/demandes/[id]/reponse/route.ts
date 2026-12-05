import { NextResponse } from 'next/server';
import { envoyerEmail } from '@/lib/email';
import { siteUrl } from '@/lib/site';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSessionProfile } from '@/lib/supabase/server';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getSessionProfile();
  if (!user) return NextResponse.json({ erreur: 'Connecte-toi.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const statut = b.statut === 'acceptee' ? 'acceptee' : b.statut === 'refusee' ? 'refusee' : null;
  if (!statut) return NextResponse.json({ erreur: 'Réponse invalide.' }, { status: 400 });

  const { data: d, error } = await supabase
    .from('demandes')
    .update({ statut })
    .eq('id', id)
    .eq('communicant_id', user.id)
    .eq('statut', 'envoyee')
    .select('id, entreprise_id, prenom_contact, annonce_id')
    .maybeSingle();
  if (error || !d) return NextResponse.json({ erreur: 'Impossible de répondre à cette demande.' }, { status: 400 });

  try {
    const admin = createAdminClient();
    const [{ data: ent }, { data: annonce }] = await Promise.all([
      admin.from('profiles').select('email').eq('id', d.entreprise_id).single(),
      admin.from('annonces').select('prenom').eq('id', d.annonce_id).single(),
    ]);
    const base = await siteUrl();
    await envoyerEmail(
      ent?.email,
      statut === 'acceptee' ? `${annonce?.prenom} a accepté ta demande` : `${annonce?.prenom} n'est pas disponible`,
      statut === 'acceptee'
        ? `Bonjour ${d.prenom_contact},\n\nBonne nouvelle : ${annonce?.prenom} a accepté ta demande. Ses coordonnées sont dans ton espace :\n${base}/espace/demandes/${d.id}\n\nacesoirr`
        : `Bonjour ${d.prenom_contact},\n\n${annonce?.prenom} n'est pas disponible pour ce projet. Avec ton Pass, tu peux contacter d'autres communicants :\n${base}/recherche\n\nacesoirr`,
    );
  } catch {}

  return NextResponse.json({ ok: true });
}
