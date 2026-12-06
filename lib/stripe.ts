import 'server-only';
import Stripe from 'stripe';
import { PASS } from '@/lib/constantes';
import { suivreServeur } from '@/lib/posthog-server';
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
    description: 'Contactez autant de monteurs, vidéastes et community managers que vous voulez. Sans engagement, résiliable à tout moment.',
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
  if (profile.stripe_customer_id) {
    // Un client cree en mode test n'existe pas en mode reel : on en recree un.
    try {
      const c = await stripe.customers.retrieve(profile.stripe_customer_id);
      if (!('deleted' in c && c.deleted)) return profile.stripe_customer_id;
    } catch {}
    await createAdminClient().from('profiles').update({ stripe_customer_id: null, stripe_pm_id: null, pass_actif_jusqu: null }).eq('id', profile.id);
  }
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
  let subs;
  try {
    subs = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 10 });
  } catch (e) {
    // Client inconnu (ex. client de test apres passage en mode reel) : plus de Pass.
    if ((e as { code?: string }).code === 'resource_missing') {
      await createAdminClient().from('profiles').update({ stripe_customer_id: null, stripe_pm_id: null, pass_actif_jusqu: null }).eq('id', userId);
      return null;
    }
    throw e;
  }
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

// Carte enregistree via Stripe Checkout (mode setup) : rien n'est preleve a ce moment-la.
export async function enregistrerCarte(userId: string, customerId: string | null, sessionId: string) {
  if (!customerId) return false;
  const stripe = getStripe();
  const s = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['setup_intent'] });
  if (s.customer !== customerId || s.mode !== 'setup' || s.status !== 'complete') return false;
  const si = s.setup_intent as Stripe.SetupIntent | null;
  const pm = typeof si?.payment_method === 'string' ? si.payment_method : si?.payment_method?.id;
  if (!pm) return false;
  await stripe.customers.update(customerId, { invoice_settings: { default_payment_method: pm } });
  await createAdminClient().from('profiles').update({ stripe_pm_id: pm }).eq('id', userId);
  return true;
}

// Le Pass demarre (premier prelevement) quand un communicant accepte la demande.
export async function demarrerPassSiBesoin(entrepriseId: string): Promise<{ ok: boolean; raison?: 'carte' | 'paiement' }> {
  const admin = createAdminClient();
  const { data: p } = await admin
    .from('profiles')
    .select('id, stripe_customer_id, stripe_pm_id, pass_actif_jusqu')
    .eq('id', entrepriseId)
    .single();
  if (!p) return { ok: false, raison: 'carte' };
  if (p.pass_actif_jusqu && new Date(p.pass_actif_jusqu) > new Date()) return { ok: true };
  if (!p.stripe_customer_id) return { ok: false, raison: 'carte' };
  const deja = await synchroniserPass(p.id, p.stripe_customer_id);
  if (deja && new Date(deja) > new Date()) return { ok: true };
  if (!p.stripe_pm_id) return { ok: false, raison: 'carte' };
  const stripe = getStripe();
  try {
    const sub = await stripe.subscriptions.create(
      {
        customer: p.stripe_customer_id,
        items: [{ price: await getPassPriceId(stripe) }],
        default_payment_method: p.stripe_pm_id,
        off_session: true,
        payment_behavior: 'error_if_incomplete',
        metadata: { user_id: p.id },
      },
      { idempotencyKey: `pass-${p.id}-${Math.floor(Date.now() / 600000)}` },
    );
    if (!['active', 'trialing'].includes(sub.status)) return { ok: false, raison: 'paiement' };
    await synchroniserPass(p.id, p.stripe_customer_id);
    await suivreServeur(p.id, 'pass_preleve', { montant: 79, devise: 'EUR', $set: { pass: 'actif' } });
    return { ok: true };
  } catch (e) {
    console.error('pass', e);
    await suivreServeur(p.id, 'prelevement_echoue', { montant: 79 });
    return { ok: false, raison: 'paiement' };
  }
}
