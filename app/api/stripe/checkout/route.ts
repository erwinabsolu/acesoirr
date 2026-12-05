import { NextResponse } from 'next/server';
import { cheminSur, siteUrl } from '@/lib/site';
import { getOrCreateCustomer, getStripe } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

// Enregistre la carte (aucun prelevement). Le Pass est preleve a la premiere acceptation.
export async function POST(req: Request) {
  const { user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ erreur: 'Connectez-vous pour continuer.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const next = cheminSur(body.next, '/espace');
  try {
    const stripe = getStripe();
    const customer = await getOrCreateCustomer(stripe, profile);
    const base = await siteUrl();
    const sep = next.includes('?') ? '&' : '?';
    const session = await stripe.checkout.sessions.create({
      mode: 'setup',
      customer,
      currency: 'eur',
      locale: 'fr',
      client_reference_id: user.id,
      success_url: `${base}${next}${sep}carte=ok&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}${next}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('checkout', e);
    return NextResponse.json({ erreur: 'Le paiement est indisponible pour le moment.' }, { status: 500 });
  }
}
