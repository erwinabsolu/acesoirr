'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconeEtoile, IconeMessage, IconePartage } from '@/components/Icones';
import { suivre } from '@/components/Analytics';
import { createClient } from '@/lib/supabase/client';
import { contientCoordonnees } from '@/lib/coordonnees';

type Props = {
  slug: string;
  prenom: string;
  photo: string | null;
  note: number | null;
  connecte: boolean;
  className?: string;
  auto?: boolean;
};

export function BoutonContacter({ slug, prenom, photo, note, connecte, className, auto }: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const [ouvert, setOuvert] = useState(false);
  const cible = `/c/${slug}/contacter`;

  useEffect(() => {
    if (auto && sp.get('contacter') === '1' && !connecte) setOuvert(true);
  }, [sp, connecte, auto]);

  return (
    <>
      <button
        type="button"
        className={className ?? 'btn btn-big btn-block'}
        onClick={() => {
          suivre('contact_clique', { communicant: slug, connecte });
          if (connecte) router.push(cible);
          else setOuvert(true);
        }}
      >
        <IconeMessage size={24} /> Contacter
      </button>
      {ouvert &&
        createPortal(
          <FenetreInscription slug={slug} prenom={prenom} photo={photo} note={note} cible={cible} fermer={() => setOuvert(false)} />,
          document.body,
        )}
    </>
  );
}

function FenetreInscription({
  prenom,
  photo,
  note,
  cible,
  fermer,
}: {
  slug: string;
  prenom: string;
  photo: string | null;
  note: number | null;
  cible: string;
  fermer: () => void;
}) {
  const router = useRouter();
  const [etape, setEtape] = useState<'email' | 'compte' | 'connexion' | 'verifier'>('email');
  const [email, setEmail] = useState('');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    document.addEventListener('keydown', echap);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', echap);
      document.body.style.overflow = '';
    };
  }, [fermer]);

  function suivant(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErreur('Indiquez une adresse email valide.');
    setErreur('');
    setEtape('compte');
  }

  async function inscrire(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const prenomU = String(f.get('prenom') || '').trim();
    const entreprise = String(f.get('entreprise') || '').trim();
    const password = String(f.get('password') || '');
    if (!prenomU || !entreprise || password.length < 8) return setErreur('Remplissez tous les champs. Mot de passe : 8 caractères minimum.');
    if (contientCoordonnees(prenomU) || contientCoordonnees(entreprise))
      return setErreur('Mettez seulement votre prénom et le nom de votre entreprise, sans email ni numéro.');
    setOccupe(true);
    setErreur('');
    const { data, error } = await createClient().auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { role: 'entreprise', prenom: prenomU, nom_entreprise: entreprise },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(cible)}`,
      },
    });
    setOccupe(false);
    if (error) {
      if (error.code === 'user_already_exists' || error.message.includes('registered')) {
        setEtape('connexion');
        return setErreur('Un compte existe déjà avec cet email : connectez-vous.');
      }
      if (error.status === 429) return setErreur("Trop d'inscriptions en peu de temps. Réessayez dans quelques minutes.");
      return setErreur("L'inscription n'a pas marché. Réessayez.");
    }
    if (data.user && data.user.identities?.length === 0) {
      setEtape('connexion');
      return setErreur('Un compte existe déjà avec cet email : connectez-vous.');
    }
    suivre('inscription', { role: 'entreprise', origine: 'fenetre_contact' });
    if (data.session) {
      router.push(cible);
      router.refresh();
    } else setEtape('verifier');
  }

  async function connecter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get('password') || '');
    setOccupe(true);
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    setOccupe(false);
    if (error) return setErreur(error.message.includes('confirmed') ? "Activez d'abord votre compte avec le lien reçu par email." : 'Email ou mot de passe incorrect.');
    router.push(cible);
    router.refresh();
  }

  return (
    <div className="voile-modal" onClick={(e) => e.target === e.currentTarget && fermer()} role="dialog" aria-modal="true" aria-label={`Contacter ${prenom}`}>
      <div className="modal">
        <button className="fermer" onClick={fermer} aria-label="Fermer">
          ×
        </button>
        {photo ? <img className="photo" src={photo} alt="" /> : <div className="photo" />}
        {note && (
          <div className="etoiles-ligne" aria-label={`Noté ${note} sur 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} style={{ opacity: i <= Math.round(note) ? 1 : 0.25 }}>
                <IconeEtoile size={16} />
              </span>
            ))}
          </div>
        )}
        <h2>Contacter {prenom}</h2>
        <p style={{ fontSize: 18 }}>Créez votre compte entreprise en 30 secondes.</p>

        {etape === 'email' && (
          <form onSubmit={suivant}>
            <input className="input" type="email" autoComplete="email" placeholder="Adresse email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            {erreur && <p className="erreur">{erreur}</p>}
            <button className="btn btn-big btn-block">Inscription par e-mail</button>
          </form>
        )}

        {etape === 'compte' && (
          <form onSubmit={inscrire}>
            <input className="input" name="prenom" placeholder="Votre prénom" autoComplete="given-name" autoFocus />
            <input className="input" name="entreprise" placeholder="Nom de votre entreprise" autoComplete="organization" />
            <input className="input" name="password" type="password" placeholder="Mot de passe (8 caractères minimum)" autoComplete="new-password" />
            {erreur && <p className="erreur">{erreur}</p>}
            <button className="btn btn-big btn-block" disabled={occupe}>
              Créer mon compte et continuer
            </button>
          </form>
        )}

        {etape === 'connexion' && (
          <form onSubmit={connecter}>
            <input className="input" type="email" autoComplete="email" placeholder="Adresse email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" name="password" type="password" placeholder="Mot de passe" autoComplete="current-password" autoFocus />
            {erreur && <p className="erreur">{erreur}</p>}
            <button className="btn btn-big btn-block" disabled={occupe}>
              Me connecter et continuer
            </button>
          </form>
        )}

        {etape === 'verifier' && (
          <p className="encadre" style={{ textAlign: 'left' }}>
            Un lien d&apos;activation vient d&apos;être envoyé à <strong>{email}</strong>. Cliquez dessus : vous reviendrez directement à votre message pour {prenom}.
          </p>
        )}

        {etape !== 'connexion' && etape !== 'verifier' && (
          <p style={{ marginTop: 18, color: 'var(--muted)' }}>
            Vous avez déjà un compte ?{' '}
            <button
              type="button"
              onClick={() => {
                setErreur('');
                setEtape('connexion');
              }}
              style={{ background: 'none', border: 0, fontWeight: 700, color: 'var(--ink)', cursor: 'pointer', fontSize: 16 }}
            >
              Connectez-vous
            </button>
          </p>
        )}
        <p className="small muted">
          En vous inscrivant, vous acceptez nos{' '}
          <Link href="/cgu" className="souligne" style={{ color: 'inherit' }}>
            conditions générales
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export function BoutonPartager({ titre }: { titre: string }) {
  const [copie, setCopie] = useState(false);
  async function partager() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: titre, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopie(true);
        setTimeout(() => setCopie(false), 2000);
      }
    } catch {}
  }
  return (
    <button type="button" onClick={partager} aria-label="Partager ce profil" title={copie ? 'Lien copié' : 'Partager'}>
      <IconePartage size={24} />
    </button>
  );
}
