import 'server-only';
import Stripe from 'stripe';
import { PASS } from '@/lib/constantes';
import { createAdminClient } from '@/lib/supabase/admin';

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY manquante');
  return new Stripe(key);
}

// Le produit et le prix du Pass sont crees automatiquement au premier paiement.
export async function getPassPriceId(stripe: Stripe) {
  const existing = await stripe.prices.list({ lookup_keys: [PASS.lookupKey], active: true, limit: 1 });
  if (existing.data[0]) return existing.data[0].id;
  const product = await stripe.products.create({
    name: `${PASS.nom} acesoirr`,
    description: 'Contacte autant de communicants que tu veux. Sans engagement, résiliable à tout moment.',
  });
  const price = await stripe.prices.create({
    product: product.id,
    currency: 'eur',
    unit_amount: PASS.prixCentimes,
    recurring: { interval: 'month' },
    lookup_key: PASS.lookupKey,
  });
  return price.id;
}

export async function getOrCreateCustomer(
  stripe: Stripe,
  profile: { id: string; email: string | null; prenom: string | null; nom_entreprise: string | null; stripe_customer_id: string | null },
) {
  if (profile.stripe_customer_id) return profile.stripe_customer_id;
  const customer = await stripe.customers.create({
    email: profile.email ?? undefined,
    name: profile.nom_entreprise || profile.prenom || undefined,
    metadata: { user_id: profile.id },
  });
  await createAdminClient().from('profiles').update({ stripe_customer_id: customer.id }).eq('id', profile.id);
  return customer.id;
}

function finDePeriode(sub: Stripe.Subscription): number | null {
  const s = sub as unknown as { current_period_end?: number };
  if (typeof s.current_period_end === 'number') return s.current_period_end;
  const ends = sub.items.data
    .map((i) => (i as unknown as { current_period_end?: number }).current_period_end)
    .filter((n): n is number => typeof n === 'number');
  return ends.length ? Math.max(...ends) : null;
}

// Relit l'abonnement chez Stripe et met a jour la date de fin du Pass. Pas de webhook a configurer.
export async function synchroniserPass(userId: string, customerId: string | null) {
  if (!customerId) return null;
  const stripe = getStripe();
  const subs = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 10 });
  let fin: number | null = null;
  for (const sub of subs.data) {
    if (!['active', 'trialing', 'past_due'].includes(sub.status)) continue;
    const f = finDePeriode(sub);
    if (f && (!fin || f > fin)) fin = f;
  }
  const iso = fin ? new Date(fin * 1000).toISOString() : null;
  await createAdminClient().from('profiles').update({ pass_actif_jusqu: iso }).eq('id', userId);
  return iso;
}
