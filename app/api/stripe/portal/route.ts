import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { siteUrl } from '@/lib/site';
import { getStripe } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

// Le portail client Stripe est configure automatiquement la premiere fois.
async function configurationPortail(stripe: Stripe, base: string) {
  const existantes = await stripe.billingPortal.configurations.list({ active: true, limit: 10 });
  const defaut = existantes.data.find((c) => c.is_default);
  if (defaut) return defaut.id;
  if (existantes.data[0]) return existantes.data[0].id;
  const conf = await stripe.billingPortal.configurations.create({
    business_profile: { headline: 'acesoirr : gérer mon Pass entreprise', privacy_policy_url: `${base}/cgu`, terms_of_service_url: `${base}/cgu` },
    features: {
      subscription_cancel: { enabled: true, mode: 'at_period_end' },
      payment_method_update: { enabled: true },
      invoice_history: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ['email', 'address', 'tax_id', 'name'] },
    },
  });
  return conf.id;
}

export async function POST() {
  const { user, profile } = await getSessionProfile();
  const base = await siteUrl();
  if (!user || !profile?.stripe_customer_id) return NextResponse.redirect(`${base}/espace`, 303);
  try {
    const stripe = getStripe();
    const configuration = await configurationPortail(stripe, base);
    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${base}/espace`,
      locale: 'fr',
      ...(configuration ? { configuration } : {}),
    });
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error('portal', e);
    return NextResponse.redirect(`${base}/espace?portail=indisponible`, 303);
  }
}
