import { NextResponse } from 'next/server';
import { cheminSur, siteUrl } from '@/lib/site';
import { getOrCreateCustomer, getPassPriceId, getStripe } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const { user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ erreur: 'Connecte-toi pour activer ton Pass.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const next = cheminSur(body.next, '/espace');
  try {
    const stripe = getStripe();
    const [price, customer] = await Promise.all([getPassPriceId(stripe), getOrCreateCustomer(stripe, profile)]);
    const base = await siteUrl();
    const sep = next.includes('?') ? '&' : '?';
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer,
      line_items: [{ price, quantity: 1 }],
      locale: 'fr',
      allow_promotion_codes: true,
      client_reference_id: user.id,
      subscription_data: { metadata: { user_id: user.id } },
      success_url: `${base}${next}${sep}pass=ok`,
      cancel_url: `${base}${next}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error('checkout', e);
    return NextResponse.json({ erreur: 'Le paiement est indisponible pour le moment.' }, { status: 500 });
  }
}
