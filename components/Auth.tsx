'use client';

import { contientCoordonnees } from '@/lib/coordonnees';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { suivre } from '@/components/Analytics';
import { createClient } from '@/lib/supabase/client';

function suivant(sp: URLSearchParams, defaut: string) {
  const n = sp.get('next');
  return n && n.startsWith('/') && !n.startsWith('//') ? n : defaut;
}

export function Inscription() {
  const sp = useSearchParams();
  const router = useRouter();
  const [role, setRole] = useState<'entreprise' | 'communicant'>(sp.get('role') === 'communicant' ? 'communicant' : 'entreprise');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [verifier, setVerifier] = useState('');
  const next = suivant(sp, role === 'communicant' ? '/espace/annonce' : '/espace');

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur('');
    const f = new FormData(e.currentTarget);
    const prenom = String(f.get('prenom') || '').trim();
    const nom_entreprise = String(f.get('nom_entreprise') || '').trim();
    const telephone = String(f.get('telephone') || '').trim();
    const email = String(f.get('email') || '').trim();
    const password = String(f.get('password') || '');
    if (!prenom || !email || password.length < 8 || (role === 'entreprise' && !nom_entreprise))
      return setErreur('Remplissez tous les champs. Mot de passe : 8 caractères minimum.');
    if (contientCoordonnees(prenom)) return setErreur('Le champ Prénom contient un email ou un numéro : mettez seulement votre prénom.');
    if (contientCoordonnees(nom_entreprise)) return setErreur('Le nom de l’entreprise contient un email ou un lien : mettez seulement le nom.');
    setOccupe(true);
    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        data: { role, prenom, nom_entreprise: role === 'entreprise' ? nom_entreprise : '', telephone },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setOccupe(false);
    if (error) {
      if (error.status === 429 || error.code === 'over_email_send_rate_limit')
        return setErreur("Trop d'inscriptions en peu de temps. Réessayez dans quelques minutes.");
      if (error.code === 'user_already_exists' || error.message.includes('registered'))
        return setErreur('Un compte existe déjà avec cet email. Connectez-vous.');
      if (error.code === 'weak_password') return setErreur('Mot de passe trop faible : 8 caractères minimum, avec des lettres et des chiffres.');
      return setErreur("L'inscription n'a pas marché. Réessayez.");
    }
    suivre('inscription', { role, origine: 'page_inscription' });
    if (data.session) {
      router.push(next);
      router.refresh();
    } else setVerifier(email);
  }

  if (verifier)
    return (
      <div className="stack">
        <h1>Vérifiez votre boîte mail</h1>
        <p className="muted">
          Nous vous avons envoyé un lien à <strong>{verifier}</strong>. Cliquez dessus pour activer votre compte : vous reviendrez directement là où vous en étiez.
        </p>
      </div>
    );

  return (
    <form onSubmit={envoyer} className="stack">
      <h1>{role === 'entreprise' ? 'Créez votre compte entreprise' : 'Créez votre compte pro'}</h1>
      <div className="chips">
        <button type="button" className="chip" aria-pressed={role === 'entreprise'} onClick={() => setRole('entreprise')}>
          Je cherche un pro
        </button>
        <button type="button" className="chip" aria-pressed={role === 'communicant'} onClick={() => setRole('communicant')}>
          Je suis monteur, vidéaste ou CM
        </button>
      </div>
      <div className="field">
        <label htmlFor="prenom">Prénom</label>
        <input id="prenom" name="prenom" className="input" autoComplete="given-name" />
      </div>
      {role === 'entreprise' && (
        <div className="field">
          <label htmlFor="nom_entreprise">Nom de votre entreprise</label>
          <input id="nom_entreprise" name="nom_entreprise" className="input" autoComplete="organization" />
        </div>
      )}
      <div className="field">
        <label htmlFor="telephone">Téléphone</label>
        <input id="telephone" name="telephone" type="tel" className="input" autoComplete="tel" />
        <span className="aide">Partagé uniquement quand une mise en relation est acceptée.</span>
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" defaultValue={sp.get('email') || ''} />
      </div>
      <div className="field">
        <label htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" className="input" autoComplete="new-password" minLength={8} />
      </div>
      {erreur && <p className="erreur">{erreur}</p>}
      <button className="btn btn-big btn-block" disabled={occupe}>
        Créer mon compte
      </button>
      <p className="small muted">
        En créant votre compte, vous acceptez les <Link href="/cgu" className="lien">conditions générales</Link>. Déjà inscrit ?{' '}
        <Link href={`/connexion?next=${encodeURIComponent(next)}`} className="lien">
          Connectez-vous
        </Link>
      </p>
    </form>
  );
}

export function Connexion() {
  const sp = useSearchParams();
  const router = useRouter();
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');
  const [occupe, setOccupe] = useState(false);
  const next = suivant(sp, '/espace');

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur('');
    const f = new FormData(e.currentTarget);
    setOccupe(true);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(f.get('email') || '').trim(),
      password: String(f.get('password') || ''),
    });
    setOccupe(false);
    if (error) return setErreur(error.message.includes('confirmed') ? "Activez d'abord votre compte avec le lien reçu par email." : 'Email ou mot de passe incorrect.');
    router.push(next);
    router.refresh();
  }

  async function oubli() {
    const email = (document.getElementById('email') as HTMLInputElement | null)?.value.trim();
    if (!email) return setErreur("Indiquez votre email, puis cliquez à nouveau sur « Mot de passe oublié ».");
    await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/nouveau-mot-de-passe`,
    });
    setErreur('');
    setInfo('Si un compte existe, un lien pour changer votre mot de passe vient de partir.');
  }

  return (
    <form onSubmit={envoyer} className="stack">
      <h1>Connexion</h1>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" />
      </div>
      {erreur && <p className="erreur">{erreur}</p>}
      {info && <p style={{ fontWeight: 700 }}>{info}</p>}
      <button className="btn btn-big btn-block" disabled={occupe}>
        Me connecter
      </button>
      <button type="button" className="btn btn-ghost btn-block" onClick={oubli}>
        Mot de passe oublié
      </button>
      <p className="small muted">
        Pas encore de compte ?{' '}
        <Link href={`/inscription?next=${encodeURIComponent(next)}`} className="lien">
          Inscrivez-vous
        </Link>
      </p>
    </form>
  );
}

export function NouveauMotDePasse() {
  const router = useRouter();
  const [erreur, setErreur] = useState('');
  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get('password') || '');
    if (password.length < 8) return setErreur('8 caractères minimum.');
    const { error } = await createClient().auth.updateUser({ password });
    if (error) return setErreur("Le lien a expiré. Recommencez depuis la page de connexion.");
    router.push('/espace');
    router.refresh();
  }
  return (
    <form onSubmit={envoyer} className="stack">
      <h1>Nouveau mot de passe</h1>
      <div className="field">
        <label htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" className="input" autoComplete="new-password" />
      </div>
      {erreur && <p className="erreur">{erreur}</p>}
      <button className="btn btn-big btn-block">Enregistrer</button>
    </form>
  );
}
