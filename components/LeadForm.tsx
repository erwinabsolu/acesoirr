'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function LeadForm({ metier, ville, secteur = '' }: { metier: string; ville: string; secteur?: string }) {
  const [etat, setEtat] = useState<'' | 'envoi' | 'ok'>('');
  const [erreur, setErreur] = useState('');

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email') || '').trim();
    const besoin = String(f.get('besoin') || '').trim();
    if (!email.includes('@') || besoin.length < 5) {
      setErreur('Indiquez votre email et votre besoin.');
      return;
    }
    setEtat('envoi');
    const { error } = await createClient().from('leads').insert({ email, besoin, metier: metier || null, ville: ville || null, secteur: secteur || null });
    if (error) {
      setErreur("L'envoi n'a pas marché. Réessayez.");
      setEtat('');
    } else setEtat('ok');
  }

  if (etat === 'ok') return <p style={{ fontWeight: 700 }}>C&apos;est noté. On vous prévient par email.</p>;
  return (
    <form onSubmit={envoyer} className="stack">
      <div className="field">
        <label htmlFor="lead-email">Votre email</label>
        <input id="lead-email" className="input" name="email" type="email" autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="lead-besoin">Votre besoin</label>
        <textarea id="lead-besoin" className="textarea" name="besoin" style={{ minHeight: 100 }} placeholder="Ex : j'ai des vidéos dans mon téléphone, je veux des réels chaque semaine" />
      </div>
      {erreur && <p className="erreur">{erreur}</p>}
      <button className="btn" disabled={etat === 'envoi'}>
        Me prévenir
      </button>
    </form>
  );
}
