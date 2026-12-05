import type { SupabaseClient } from '@supabase/supabase-js';
import type { Note } from '@/components/CarteCommunicant';

export async function notesPour(supabase: SupabaseClient, ids: string[]) {
  const map = new Map<string, NonNullable<Note>>();
  if (!ids.length) return map;
  const { data } = await supabase.from('annonces_notes').select('annonce_id, moyenne, nombre').in('annonce_id', ids);
  for (const n of data ?? []) map.set(n.annonce_id, { moyenne: Number(n.moyenne), nombre: n.nombre });
  return map;
}
