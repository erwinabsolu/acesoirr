'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { IconeCadenas } from '@/components/Icones';
import { suivre } from '@/components/Analytics';
import { PASS } from '@/lib/constantes';

export function PassPaiement({ slug, prenom }: { slug: string; prenom: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const cle = `acesoirr_demande_${slug}`;
  const chemin = `/c/${slug}/contacter/pass`;
  const [etat, setEtat] = useState<'' | 'redirection' | 'envoi'>('');
  const [erreur, setErreur] = useState('');
  const lance = useRef(false);

  async function envoyerDemande() {
    let b: { message?: string; ville?: string; telephone?: string } | null = null;
    try {
      b = JSON.parse(localStorage.getItem(cle) || 'null');
    } catch {}
    if (!b?.message) return router.push(`/c/${slug}/contacter`);
    const r = await fetch('/api/demandes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, ...b }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.id) {
      localStorage.removeItem(cle);
      router.push(`/espace/demandes/${j.id}?envoyee=1`);
    } else {
      setEtat('');
      setErreur(j.erreur || "L'envoi n'a pas marché. Réessayez.");
    }
  }

  // Retour de Stripe : on enregistre la carte puis on envoie la demande.
  useEffect(() => {
    const sessionId = sp.get('session_id');
    if (sp.get('carte') !== 'ok' || !sessionId || lance.current) return;
    lance.current = true;
    setEtat('envoi');
    (async () => {
      const r = await fetch('/api/stripe/carte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sessionId }) });
      if (!r.ok) {
        setEtat('');
        return setErreur("Votre carte n'a pas pu être enregistrée. Réessayez.");
      }
      await envoyerDemande();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  async function payer() {
    suivre('paiement_lance', { communicant: slug });
    setErreur('');
    setEtat('redirection');
    const r = await fetch('/api/stripe/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ next: chemin }) });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url;
    else {
      setEtat('');
      setErreur(j.erreur || 'Le paiement est indisponible pour le moment.');
    }
  }

  return (
    <div>
      <h2>Moyen de paiement</h2>
      <div className="segment">
        <span>Carte bancaire</span>
      </div>
      <div className="carte-ligne">
        <span>Visa · Mastercard · CB · Amex</span>
        <span>
          <IconeCadenas size={14} /> Paiement 100 % sécurisé par Stripe
        </span>
      </div>
      {erreur && (
        <p className="erreur" style={{ margin: '12px 0' }}>
          {erreur}
        </p>
      )}
      <div className="suivant" style={{ marginTop: 28 }}>
        <button className="btn btn-big btn-ombre" onClick={payer} disabled={etat !== ''}>
          {etat === 'envoi' ? 'Envoi de votre demande…' : etat === 'redirection' ? 'Ouverture du paiement…' : 'Envoyer la demande'}
        </button>
      </div>
      <p className="mention">
        Vous enregistrez votre carte maintenant. {PASS.prixAffiche} ne seront prélevés que lorsque {prenom} acceptera votre demande, puis chaque mois
        jusqu&apos;à résiliation depuis votre espace.{' '}
        <Link href="/cgu" className="souligne">
          Conditions
        </Link>
      </p>
    </div>
  );
}
