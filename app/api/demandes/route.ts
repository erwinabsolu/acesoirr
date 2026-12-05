import { NextResponse } from 'next/server';
import { BUDGETS, DELAIS, TYPES_PROJET } from '@/lib/constantes';
import { contientCoordonnees } from '@/lib/coordonnees';
import { envoyerEmail } from '@/lib/email';
import { siteUrl } from '@/lib/site';
import { synchroniserPass } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSessionProfile } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const { supabase, user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ erreur: 'Connecte-toi.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const message = String(b.message || '').trim();
  if (
    !TYPES_PROJET.includes(b.type_projet) ||
    !BUDGETS.includes(b.budget) ||
    !DELAIS.includes(b.delai) ||
    message.length < 50 ||
    message.length > 4000
  )
    return NextResponse.json({ erreur: 'Demande incomplète.' }, { status: 400 });
  if (contientCoordonnees(message))
    return NextResponse.json(
      { erreur: "Retire ton téléphone, ton email ou tes liens : ils sont partagés automatiquement quand le communicant accepte." },
      { status: 400 },
    );

  // Pass : relire Stripe si la date connue est depassee.
  let jusqu = profile.pass_actif_jusqu as string | null;
  if ((!jusqu || new Date(jusqu) <= new Date()) && profile.stripe_customer_id) {
    try {
      jusqu = await synchroniserPass(user.id, profile.stripe_customer_id);
    } catch {}
  }
  if (!jusqu || new Date(jusqu) <= new Date()) return NextResponse.json({ code: 'pass' }, { status: 402 });

  const { data: annonce } = await supabase
    .from('annonces')
    .select('id, prenom, communicant_id')
    .eq('slug', String(b.slug || ''))
    .eq('statut', 'publiee')
    .maybeSingle();
  if (!annonce) return NextResponse.json({ erreur: 'Ce profil n’existe plus.' }, { status: 404 });

  const { data: d, error } = await supabase
    .from('demandes')
    .insert({
      annonce_id: annonce.id,
      entreprise_id: user.id,
      nom_entreprise: profile.nom_entreprise || profile.prenom || 'Entreprise',
      prenom_contact: profile.prenom || 'Contact',
      type_projet: b.type_projet,
      budget: b.budget,
      delai: b.delai,
      message,
    })
    .select('id')
    .single();
  if (error || !d) {
    console.error('demande', error);
    return NextResponse.json({ erreur: "L'envoi n'a pas marché. Réessaie." }, { status: 400 });
  }

  try {
    const { data: com } = await createAdminClient().from('profiles').select('email').eq('id', annonce.communicant_id).single();
    const base = await siteUrl();
    await envoyerEmail(
      com?.email,
      `Nouvelle demande de ${profile.nom_entreprise || profile.prenom}`,
      `Bonjour ${annonce.prenom},\n\n${profile.prenom} (${profile.nom_entreprise || 'entreprise'}) t'a envoyé une demande sur acesoirr :\n\nProjet : ${b.type_projet}\nBudget : ${b.budget}\nDélai : ${b.delai}\n\n${message}\n\nRéponds ici : ${base}/espace/demandes/${d.id}\n\nacesoirr`,
    );
  } catch {}

  return NextResponse.json({ id: d.id });
}
