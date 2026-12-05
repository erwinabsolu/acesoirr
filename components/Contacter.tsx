'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BUDGETS, DELAIS, PASS, TYPES_PROJET } from '@/lib/constantes';

type Brouillon = { type_projet: string; budget: string; delai: string; message: string };
type Etape = 'besoin' | 'compte' | 'pass' | 'envoi';

export function Contacter({
  annonce,
  connecte,
  estLeCommunicant,
  prenomUtilisateur,
}: {
  annonce: { slug: string; prenom: string; titre: string; photo_url: string | null };
  connecte: boolean;
  estLeCommunicant: boolean;
  prenomUtilisateur: string | null;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const cle = `acesoirr_brouillon_${annonce.slug}`;
  const chemin = `/c/${annonce.slug}/contacter`;
  const [etape, setEtape] = useState<Etape>('besoin');
  const [b, setB] = useState<Brouillon>({ type_projet: '', budget: '', delai: '', message: '' });
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  async function envoyerDemande(brouillon: Brouillon) {
    setEtape('envoi');
    const r = await fetch('/api/demandes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: annonce.slug, ...brouillon }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.id) {
      localStorage.removeItem(cle);
      router.push(`/espace/demandes/${j.id}?envoyee=1`);
    } else if (j.code === 'pass') {
      setEtape('pass');
    } else {
      setErreur(j.erreur || "L'envoi n'a pas marché. Réessaie.");
      setEtape('besoin');
    }
  }

  async function verifierPassPuisEnvoyer(brouillon: Brouillon) {
    setOccupe(true);
    const r = await fetch('/api/pass', { cache: 'no-store' });
    const j = await r.json().catch(() => ({}));
    setOccupe(false);
    if (j.actif) await envoyerDemande(brouillon);
    else setEtape('pass');
  }

  useEffect(() => {
    let brouillon: Brouillon | null = null;
    try {
      brouillon = JSON.parse(localStorage.getItem(cle) || 'null');
    } catch {}
    if (!brouillon) return;
    setB(brouillon);
    if (connecte && !estLeCommunicant) verifierPassPuisEnvoyer(brouillon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function valider(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    if (!b.type_projet || !b.budget || !b.delai) return setErreur('Choisis un type de projet, un budget et un délai.');
    if (b.message.trim().length < 50) return setErreur('Décris ton besoin en au moins 50 caractères.');
    localStorage.setItem(cle, JSON.stringify(b));
    if (!connecte) setEtape('compte');
    else verifierPassPuisEnvoyer(b);
  }

  async function payer() {
    setOccupe(true);
    setErreur('');
    const r = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ next: chemin }),
    });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url;
    else {
      setErreur(j.erreur || 'Le paiement est indisponible pour le moment.');
      setOccupe(false);
    }
  }

  const n = { besoin: 1, compte: 2, pass: 3, envoi: 4 }[etape];
  const enTete = (
    <div className="mini-profil" style={{ marginBottom: 20 }}>
      {annonce.photo_url ? <img src={annonce.photo_url} alt="" /> : <span className="avatar">{annonce.prenom[0]}</span>}
      <div>
        <div style={{ fontWeight: 800 }}>{annonce.prenom}</div>
        <div className="muted small">{annonce.titre}</div>
      </div>
    </div>
  );

  if (estLeCommunicant)
    return (
      <div className="stack">
        <h1>C&apos;est ton annonce.</h1>
        <p className="muted">Tu ne peux pas te contacter toi-même.</p>
        <Link className="btn" href="/espace">
          Mon espace
        </Link>
      </div>
    );

  return (
    <div>
      {enTete}
      <div className="progression" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={i <= n ? 'ok' : ''} />
        ))}
      </div>

      {etape === 'besoin' && (
        <form onSubmit={valider} className="stack">
          <h1>Dis à {annonce.prenom} ce que tu veux</h1>
          <p className="muted">Plus c&apos;est précis, plus il te répond vite.</p>
          <div className="field">
            <span className="label">Ton projet</span>
            <div className="chips">
              {TYPES_PROJET.map((t) => (
                <button type="button" key={t} className="chip" aria-pressed={b.type_projet === t} onClick={() => setB({ ...b, type_projet: t })}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="budget">Ton budget</label>
            <select id="budget" className="select" value={b.budget} onChange={(e) => setB({ ...b, budget: e.target.value })}>
              <option value="">Choisir</option>
              {BUDGETS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="delai">Pour quand ?</label>
            <select id="delai" className="select" value={b.delai} onChange={(e) => setB({ ...b, delai: e.target.value })}>
              <option value="">Choisir</option>
              {DELAIS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="message">Ton message</label>
            <textarea
              id="message"
              className="textarea"
              value={b.message}
              placeholder={`Bonjour ${annonce.prenom}, j'ai une entreprise de… J'ai déjà des vidéos tournées sur mon téléphone, il me faudrait…`}
              onChange={(e) => setB({ ...b, message: e.target.value })}
            />
            <span className="aide">
              {b.message.trim().length}/50 caractères minimum. Pas de téléphone ni d&apos;email ici : ils sont partagés automatiquement quand {annonce.prenom} accepte.
            </span>
          </div>
          {erreur && <p className="erreur">{erreur}</p>}
          <button className="btn btn-big btn-block" disabled={occupe}>
            Continuer
          </button>
        </form>
      )}

      {etape === 'compte' && (
        <div className="stack">
          <h1>Crée ton compte pour envoyer ta demande</h1>
          <p className="muted">Ta demande est gardée. Il ne reste qu&apos;à créer ton compte entreprise.</p>
          <Link className="btn btn-big btn-block" href={`/inscription?role=entreprise&next=${encodeURIComponent(chemin)}`}>
            Créer mon compte entreprise
          </Link>
          <Link className="btn btn-ghost btn-block" href={`/connexion?next=${encodeURIComponent(chemin)}`}>
            J&apos;ai déjà un compte
          </Link>
        </div>
      )}

      {etape === 'pass' && (
        <div className="stack">
          <h1>{prenomUtilisateur ? `${prenomUtilisateur}, ` : ''}active ton {PASS.nom}</h1>
          <p className="muted">Ta demande à {annonce.prenom} part dès que ton Pass est actif.</p>
          <div className="carte-pass">
            <div>
              <span className="montant">{PASS.prixAffiche}</span> <span className="muted">/ mois</span>
            </div>
            <ul>
              <li>Contacte autant de communicants que tu veux</li>
              <li>Coordonnées partagées dès qu&apos;un communicant accepte</li>
              <li>Messagerie avec chaque communicant</li>
              <li>Sans engagement : résiliable en un clic depuis ton espace</li>
            </ul>
            {erreur && <p className="erreur">{erreur}</p>}
            <button className="btn btn-big btn-block" onClick={payer} disabled={occupe}>
              Activer mon Pass et envoyer ma demande
            </button>
            <p className="aide">
              Abonnement mensuel à {PASS.prixAffiche}, renouvelé automatiquement chaque mois jusqu&apos;à résiliation. Paiement sécurisé par
              Stripe. <Link href="/cgu" className="lien">Conditions</Link>
            </p>
          </div>
          <button className="btn btn-ghost" onClick={() => setEtape('besoin')}>
            Modifier ma demande
          </button>
        </div>
      )}

      {etape === 'envoi' && (
        <div className="stack">
          <h1>Envoi de ta demande…</h1>
          {sp.get('pass') === 'ok' && <p className="muted">Ton Pass est actif.</p>}
        </div>
      )}
    </div>
  );
}
