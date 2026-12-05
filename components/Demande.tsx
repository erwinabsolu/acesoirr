'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { contientCoordonnees } from '@/lib/coordonnees';
import { createClient } from '@/lib/supabase/client';

export function Reponse({ id }: { id: string }) {
  const router = useRouter();
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState('');
  async function repondre(statut: 'acceptee' | 'refusee') {
    setOccupe(true);
    const r = await fetch(`/api/demandes/${id}/reponse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut }),
    });
    setOccupe(false);
    if (!r.ok) return setErreur("La réponse n'a pas pu être enregistrée.");
    router.refresh();
  }
  return (
    <div className="bloc" style={{ marginTop: 24 }}>
      <h2>Êtes-vous disponible ?</h2>
      <p className="muted">Si vous acceptez, vous recevez tous les deux vos coordonnées.</p>
      {erreur && <p className="erreur">{erreur}</p>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-big" style={{ flex: 1 }} disabled={occupe} onClick={() => repondre('acceptee')}>
          Accepter
        </button>
        <button className="btn btn-ghost btn-big" disabled={occupe} onClick={() => repondre('refusee')}>
          Refuser
        </button>
      </div>
    </div>
  );
}

type Msg = { id: string; auteur_id: string; contenu: string; created_at: string };

export function Messages({ demandeId, userId, autre, messages, accepte }: { demandeId: string; userId: string; autre: string; messages: Msg[]; accepte: boolean }) {
  const router = useRouter();
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    const contenu = texte.trim();
    if (!contenu) return;
    if (!accepte && contientCoordonnees(contenu))
      return setErreur('Pas de téléphone, d’email ni de lien avant l’acceptation : ils sont partagés automatiquement.');
    setOccupe(true);
    const { error } = await createClient().from('messages').insert({ demande_id: demandeId, auteur_id: userId, contenu });
    setOccupe(false);
    if (error) return setErreur("Le message n'est pas parti.");
    setTexte('');
    setErreur('');
    router.refresh();
  }

  return (
    <div style={{ marginTop: 32 }}>
      <h2 style={{ fontSize: 22 }}>Messages</h2>
      <div className="fil">
        {messages.length === 0 && <p className="muted">Aucun message pour l&apos;instant.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`bulle${m.auteur_id === userId ? ' moi' : ''}`}>
            <div className="qui">
              {m.auteur_id === userId ? 'Vous' : autre} · {new Date(m.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
            </div>
            {m.contenu}
          </div>
        ))}
      </div>
      <form onSubmit={envoyer} className="stack">
        <textarea className="textarea" style={{ minHeight: 90 }} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder={`Écrire à ${autre}`} aria-label="Message" />
        {erreur && <p className="erreur">{erreur}</p>}
        <button className="btn" disabled={occupe || !texte.trim()}>
          Envoyer
        </button>
      </form>
    </div>
  );
}

export function AvisForm({ demandeId, annonceId, prenom }: { demandeId: string; annonceId: string; prenom: string }) {
  const router = useRouter();
  const [note, setNote] = useState(0);
  const [commentaire, setCommentaire] = useState('');
  const [erreur, setErreur] = useState('');
  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!note) return setErreur('Choisissez une note.');
    if (commentaire.trim().length < 10) return setErreur('Écrivez au moins quelques mots.');
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data: p } = await supabase.from('profiles').select('prenom, nom_entreprise').eq('id', user!.id).single();
    const auteur = [p?.prenom, p?.nom_entreprise].filter(Boolean).join(', ');
    const { error } = await supabase
      .from('avis')
      .insert({ demande_id: demandeId, annonce_id: annonceId, entreprise_id: user!.id, auteur: auteur || 'Entreprise', note, commentaire: commentaire.trim() });
    if (error) return setErreur("L'avis n'a pas pu être publié.");
    router.refresh();
  }
  return (
    <form onSubmit={envoyer} className="bloc" style={{ marginTop: 32 }}>
      <h2>Votre avis sur {prenom}</h2>
      <div className="etoiles" role="radiogroup" aria-label="Note">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" className={i <= note ? 'on' : ''} aria-label={`${i} sur 5`} aria-pressed={i === note} onClick={() => setNote(i)}>
            ★
          </button>
        ))}
      </div>
      <textarea className="textarea" style={{ minHeight: 90 }} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aria-label="Ton avis" placeholder="Comment s'est passée la collaboration ?" />
      {erreur && <p className="erreur">{erreur}</p>}
      <button className="btn">Publier mon avis</button>
    </form>
  );
}
