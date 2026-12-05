import { headers } from 'next/headers';

export async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'www.acesoirr.com';
  const proto = h.get('x-forwarded-proto') || 'https';
  return `${proto}://${host}`;
}

export function cheminSur(next: string | null | undefined, defaut = '/espace') {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return defaut;
  return next;
}
