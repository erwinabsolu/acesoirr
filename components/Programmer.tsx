'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { IconeFleche } from '@/components/Icones';
import { suivre } from '@/components/Analytics';
import { contientCoordonnees } from '@/lib/coordonnees';

export function Programmer({ slug, messageInitial, ville: v0, telephone: t0 }: { slug: string; messageInitial: string; ville: string; telephone: string }) {
  const router = useRouter();
  const cle = `acesoirr_demande_${slug}`;
  const [message, setMessage] = useState(messageInitial);
  const [ville, setVille] = useState(v0);
  const [telephone, setTelephone] = useState(t0);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem(cle) || 'null');
      if (b?.message) setMessage(b.message);
      if (b?.ville) setVille(b.ville);
      if (b?.telephone) setTelephone(b.telephone);
    } catch {}
  }, [cle]);

  async function suivant(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    if (message.trim().length < 20) return setErreur('Votre message est trop court.');
    if (contientCoordonnees(message)) return setErreur('Retirez téléphone, email et liens du message : ils sont transmis automatiquement quand le communicant accepte.');
    if (telephone.replace(/\D/g, '').length < 6) return setErreur('Indiquez votre numéro de téléphone.');
    const brouillon = { message: message.trim(), ville: ville.trim(), telephone: telephone.trim() };
    localStorage.setItem(cle, JSON.stringify(brouillon));
    setOccupe(true);
    suivre('message_valide', { communicant: slug });
    const r = await fetch('/api/demandes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, ...brouillon }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.id) {
      localStorage.removeItem(cle);
      router.push(`/espace/demandes/${j.id}?envoyee=1`);
    } else if (j.code === 'pass') {
      router.push(`/c/${slug}/contacter/pass`);
    } else {
      setOccupe(false);
      setErreur(j.erreur || "L'envoi n'a pas marché. Réessayez.");
    }
  }

  return (
    <form onSubmit={suivant}>
      <h2>Votre message</h2>
      <textarea className="textarea" style={{ minHeight: 220 }} value={message} onChange={(e) => setMessage(e.target.value)} aria-label="Votre message" />
      <h2>Les coordonnées pour vous contacter</h2>
      <p style={{ fontSize: 17 }}>Elles ne sont communiquées qu&apos;aux communicants que vous sélectionnez</p>
      <div className="deux-champs">
        <div className="field">
          <label htmlFor="ville">Ville</label>
          <input id="ville" className="input" value={ville} onChange={(e) => setVille(e.target.value)} placeholder="Paris, Bruxelles, Liège…" autoComplete="address-level2" />
        </div>
        <div className="field">
          <label htmlFor="tel">Numéro de téléphone</label>
          <input id="tel" className="input" type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="06 12 34 56 78 ou +32 470 12 34 56" autoComplete="tel" />
        </div>
      </div>
      {erreur && (
        <p className="erreur" style={{ marginTop: 20 }}>
          {erreur}
        </p>
      )}
      <div className="suivant">
        <button className="btn btn-big btn-ombre" disabled={occupe}>
          Suivant <IconeFleche size={24} />
        </button>
      </div>
    </form>
  );
}
