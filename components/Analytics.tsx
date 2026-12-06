'use client';

import posthog from 'posthog-js';
import { useEffect } from 'react';
import { POSTHOG_HOST, POSTHOG_KEY } from '@/lib/constantes';

let pret = false;
function init() {
  if (pret || typeof window === 'undefined') return;
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only',
    capture_pageview: 'history_change',
    capture_pageleave: true,
  });
  posthog.register({ site: 'acesoirr' });
  pret = true;
}

// Evenement produit. Toujours tague site=acesoirr.
export function suivre(evenement: string, proprietes: Record<string, unknown> = {}) {
  init();
  posthog.capture(evenement, { site: 'acesoirr', ...proprietes });
}

export function Analytics({ userId, role }: { userId: string | null; role: string | null }) {
  useEffect(() => {
    init();
    if (userId) posthog.identify(userId, { role: role ?? undefined, site: 'acesoirr' });
  }, [userId, role]);
  return null;
}

// Declenche un evenement a l'affichage d'une page serveur.
export function SuivreAffichage({ evenement, proprietes }: { evenement: string; proprietes?: Record<string, unknown> }) {
  useEffect(() => {
    suivre(evenement, proprietes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evenement, JSON.stringify(proprietes ?? {})]);
  return null;
}
