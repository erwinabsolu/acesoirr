import { NextResponse } from 'next/server';
import { envoyerEmail } from '@/lib/email';
import { suivreServeur } from '@/lib/posthog-server';
import { siteUrl } from '@/lib/site';
import { demarrerPassSiBesoin } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSessionProfile } from '@/lib/supabase/server';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getSessionProfile();
  if (!user) return NextResponse.json({ erreur: 'Connectez-vous.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const statut = b.statut === 'acceptee' ? 'acceptee' : b.statut === 'refusee' ? 'refusee' : null;
  if (!statut) return NextResponse.json({ erreur: 'Réponse invalide.' }, { status: 400 });

  const { data: avant } = await supabase
    .from('demandes')
    .select('id, entreprise_id, prenom_contact, annonce_id, statut')
    .eq('id', id)
    .eq('communicant_id', user.id)
    .maybeSingle();
  if (!avant || avant.statut !== 'envoyee') return NextResponse.json({ erreur: 'Cette demande a déjà reçu une réponse.' }, { status: 400 });

  const admin = createAdminClient();
  const base = await siteUrl();
  const [{ data: ent }, { data: annonce }] = await Promise.all([
    admin.from('profiles').select('email').eq('id', avant.entreprise_id).single(),
    admin.from('annonces').select('prenom').eq('id', avant.annonce_id).single(),
  ]);

  // Comme sur Superprof : le Pass de l'entreprise est preleve au moment ou le communicant accepte.
  if (statut === 'acceptee') {
    const pass = await demarrerPassSiBesoin(avant.entreprise_id);
    if (!pass.ok) {
      await envoyerEmail(
        ent?.email,
        `${annonce?.prenom} veut accepter votre demande`,
        `Bonjour ${avant.prenom_contact},\n\n${annonce?.prenom} veut accepter votre demande, mais le paiement de votre Pass n'a pas abouti. Mettez à jour votre carte depuis votre espace pour débloquer la mise en relation :\n${base}/espace\n\nacesoirr`,
      );
      return NextResponse.json(
        { erreur: "Le paiement de l'entreprise n'a pas abouti. Elle vient d'être prévenue : réessayez d'accepter un peu plus tard." },
        { status: 402 },
      );
    }
  }

  // La reponse passe par le serveur : en base, le monteur ne peut pas changer le statut lui-meme (sinon pas de prelevement).
  const { error } = await admin.from('demandes').update({ statut }).eq('id', id).eq('communicant_id', user.id).eq('statut', 'envoyee');
  if (error) return NextResponse.json({ erreur: 'Impossible de répondre à cette demande.' }, { status: 400 });

  await suivreServeur(user.id, statut === 'acceptee' ? 'demande_acceptee' : 'demande_refusee', { demande: id, entreprise: avant.entreprise_id });
  await envoyerEmail(
    ent?.email,
    statut === 'acceptee' ? `${annonce?.prenom} a accepté votre demande` : `${annonce?.prenom} n'est pas disponible`,
    statut === 'acceptee'
      ? `Bonjour ${avant.prenom_contact},\n\nBonne nouvelle : ${annonce?.prenom} a accepté votre demande. Ses coordonnées sont dans votre espace :\n${base}/espace/demandes/${id}\n\nacesoirr`
      : `Bonjour ${avant.prenom_contact},\n\n${annonce?.prenom} n'est pas disponible pour ce projet. D'autres monteurs vous attendent ici :\n${base}/recherche\n\nacesoirr`,
  );
  return NextResponse.json({ ok: true });
}
