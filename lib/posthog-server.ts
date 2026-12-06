import 'server-only';
import { PostHog } from 'posthog-node';
import { POSTHOG_HOST, POSTHOG_KEY } from '@/lib/constantes';

// Evenements serveur (paiement, prelevement) : impossibles a fausser depuis le navigateur.
export async function suivreServeur(userId: string, evenement: string, proprietes: Record<string, unknown> = {}) {
  try {
    const ph = new PostHog(POSTHOG_KEY, { host: POSTHOG_HOST, flushAt: 1, flushInterval: 0 });
    ph.capture({ distinctId: userId, event: evenement, properties: { site: 'acesoirr', ...proprietes } });
    await ph.shutdown();
  } catch {
    // L'analyse ne doit jamais bloquer le parcours.
  }
}
