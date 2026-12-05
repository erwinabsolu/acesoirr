import { NextResponse } from 'next/server';
import { synchroniserPass } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Statut du Pass. Si la date connue est depassee, on relit Stripe (retour de paiement, renouvellement).
export async function GET() {
  const { user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ actif: false, connecte: false });
  let jusqu: string | null = profile.pass_actif_jusqu;
  if ((!jusqu || new Date(jusqu) <= new Date()) && profile.stripe_customer_id) {
    try {
      jusqu = await synchroniserPass(user.id, profile.stripe_customer_id);
    } catch {
      // Stripe indisponible : on garde la valeur connue.
    }
  }
  return NextResponse.json({ connecte: true, actif: !!jusqu && new Date(jusqu) > new Date(), jusqu });
}
