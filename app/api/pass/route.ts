import { NextResponse } from 'next/server';
import { synchroniserPass } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// actif : Pass en cours. carte : carte enregistree, prelevee a la premiere acceptation.
export async function GET() {
  const { user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ actif: false, carte: false, connecte: false });
  let jusqu: string | null = profile.pass_actif_jusqu;
  if ((!jusqu || new Date(jusqu) <= new Date()) && profile.stripe_customer_id) {
    try {
      jusqu = await synchroniserPass(user.id, profile.stripe_customer_id);
    } catch {}
  }
  const actif = !!jusqu && new Date(jusqu) > new Date();
  return NextResponse.json({ connecte: true, actif, carte: !!profile.stripe_pm_id, jusqu });
}
