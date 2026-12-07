import { NextResponse } from 'next/server';
import { messageCoordonnee } from '@/lib/coordonnees';
import { envoyerEmail } from '@/lib/email';
import { suivreServeur } from '@/lib/posthog-server';
import { siteUrl } from '@/lib/site';
import { synchroniserPass } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSessionProfile } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const { supabase, user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ erreur: 'Connectez-vous.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const message = String(b.message || '').trim();
  const ville = String(b.ville || '').trim().slice(0, 120);
  const telephone = String(b.telephone || '').trim().slice(0, 30);
  if (message.length < 20 || message.length > 4000) return NextResponse.json({ erreur: 'Votre message est trop court.' }, { status: 400 });
  const interdit = messageCoordonnee(message);
  if (interdit) return NextResponse.json({ erreur: interdit }, { status: 400 });
  if (telephone.replace(/\D/g, '').length < 6) return NextResponse.json({ erreur: 'Indiquez votre numéro de téléphone.' }, { status: 400 });

  await supabase.from('profiles').update({ ville: ville || null, telephone }).eq('id', user.id);

  let jusqu = profile.pass_actif_jusqu as string | null;
  if ((!jusqu || new Date(jusqu) <= new Date()) && profile.stripe_customer_id) {
    try {
      jusqu = await synchroniserPass(user.id, profile.stripe_customer_id);
    } catch {}
  }
  const passActif = !!jusqu && new Date(jusqu) > new Date();
  if (!passActif && !profile.stripe_pm_id) return NextResponse.json({ code: 'pass' }, { status: 402 });

  const { data: annonce } = await supabase
    .from('annonces')
    .select('id, prenom, communicant_id')
    .eq('slug', String(b.slug || ''))
    .eq('statut', 'publiee')
    .not('tarif_min', 'is', null)
    .overlaps('metiers', ['monteur'])
    .maybeSingle();
  if (!annonce) return NextResponse.json({ erreur: "Ce monteur n'est plus disponible." }, { status: 404 });

  const { data: d, error } = await supabase
    .from('demandes')
    .insert({
      annonce_id: annonce.id,
      entreprise_id: user.id,
      nom_entreprise: profile.nom_entreprise || profile.prenom || 'Entreprise',
      prenom_contact: profile.prenom || 'Contact',
      message,
    })
    .select('id')
    .single();
  if (error?.code === '23505')
    return NextResponse.json({ erreur: `Vous avez déjà écrit à ${annonce.prenom}. Sa réponse arrive dans votre espace.` }, { status: 400 });
  if (error?.message?.includes('COORDONNEES'))
    return NextResponse.json({ erreur: 'Retirez téléphone, email et liens du message : ils sont transmis quand la personne accepte.' }, { status: 400 });
  if (error || !d) {
    console.error('demande', error);
    return NextResponse.json({ erreur: "L'envoi n'a pas marché. Réessayez." }, { status: 400 });
  }

  try {
    const { data: com } = await createAdminClient().from('profiles').select('email').eq('id', annonce.communicant_id).single();
    const base = await siteUrl();
    await envoyerEmail(
      com?.email,
      `Nouvelle demande de ${profile.nom_entreprise || profile.prenom}`,
      `Bonjour ${annonce.prenom},\n\n${profile.prenom} (${profile.nom_entreprise || 'entreprise'}${ville ? `, ${ville}` : ''}) vous a envoyé une demande sur acesoirr :\n\n${message}\n\nAcceptez ou refusez ici : ${base}/espace/demandes/${d.id}\n\nacesoirr`,
    );
  } catch {}

  await suivreServeur(user.id, 'demande_envoyee', { communicant: String(b.slug || ''), pass_actif: passActif });
  return NextResponse.json({ id: d.id });
}
