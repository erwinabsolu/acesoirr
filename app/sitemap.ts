import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/constantes';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = 'https://www.acesoirr.com';
  const pages = ['', '/recherche', '/devenir-communicant', '/cgu'].map((p) => ({ url: `${base}${p}` }));
  try {
    const { data } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      .from('annonces')
      .select('slug, updated_at')
      .eq('statut', 'publiee')
      .not('tarif_min', 'is', null)
      .overlaps('metiers', ['monteur', 'videaste'])
      .limit(5000);
    return [...pages, ...(data ?? []).map((a) => ({ url: `${base}/c/${a.slug}`, lastModified: a.updated_at }))];
  } catch {
    return pages;
  }
}
