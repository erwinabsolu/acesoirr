import { NextResponse } from 'next/server';
import { suivreServeur } from '@/lib/posthog-server';
import { enregistrerCarte } from '@/lib/stripe';
import { getSessionProfile } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const { user, profile } = await getSessionProfile();
  if (!user || !profile) return NextResponse.json({ ok: false }, { status: 401 });
  const { session_id } = await req.json().catch(() => ({}));
  if (typeof session_id !== 'string' || !session_id.startsWith('cs_')) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const ok = await enregistrerCarte(user.id, profile.stripe_customer_id, session_id);
    if (ok) await suivreServeur(user.id, 'carte_enregistree', { prix_pass: 79 });
    return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
  } catch (e) {
    console.error('carte', e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
