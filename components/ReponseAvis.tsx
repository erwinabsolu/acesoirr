'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function ReponseAvis({ avisId }: { avisId: string }) {
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  if (!ouvert)
    return (
      <button className="pill" style={{ margin: '-6px 0 20px' }} onClick={() => setOuvert(true)}>
        Répondre à cet avis
      </button>
    );
  return (
    <form
      className="avis-reponse stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (texte.trim().length < 2) return;
        const { error } = await createClient().from('avis').update({ reponse: texte.trim() }).eq('id', avisId);
        if (error) return setErreur("La réponse n'a pas été publiée.");
        router.refresh();
      }}
    >
      <textarea className="textarea" style={{ minHeight: 100, background: '#fff' }} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Votre réponse, visible publiquement" />
      {erreur && <p className="erreur">{erreur}</p>}
      <button className="btn">Publier ma réponse</button>
    </form>
  );
}
