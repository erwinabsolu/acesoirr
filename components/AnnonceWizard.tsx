'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { METIERS, SECTEURS, metierLabel, slugify, uniteTarif } from '@/lib/constantes';
import { suivre } from '@/components/Analytics';
import { createClient } from '@/lib/supabase/client';
import { PhotoUpload } from '@/components/PhotoUpload';

type Annonce = {
  slug?: string;
  titre: string;
  metiers: string[];
  secteurs: string[];
  bio: string;
  methode: string;
  ville: string;
  a_distance: boolean;
  se_deplace: boolean;
  tarif_min: string;
  premier_echange_offert: boolean;
  photo_url: string;
  portfolio: string[];
};

const TITRES = ['Votre métier', 'Votre titre', 'Vous et votre méthode', 'Votre zone et votre tarif', 'Votre photo et vos réalisations'];

export function AnnonceWizard({
  userId,
  prenom: prenomInitial,
  telephone: telInitial,
  existante,
  etapeInitiale = 0,
}: {
  userId: string;
  prenom: string;
  telephone: string;
  existante: Record<string, any> | null;
  etapeInitiale?: number;
}) {
  const router = useRouter();
  const [etape, setEtape] = useState(Math.min(Math.max(etapeInitiale, 0), 4));
  const [prenom, setPrenom] = useState(prenomInitial);
  const [telephone, setTelephone] = useState(telInitial);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [a, setA] = useState<Annonce>({
    slug: existante?.slug,
    titre: existante?.titre ?? '',
    metiers: existante?.metiers ?? [],
    secteurs: existante?.secteurs ?? [],
    bio: existante?.bio ?? '',
    methode: existante?.methode ?? '',
    ville: existante?.ville ?? '',
    a_distance: existante?.a_distance ?? false,
    se_deplace: existante?.se_deplace ?? true,
    tarif_min: existante?.tarif_min != null ? String(existante.tarif_min) : '',
    premier_echange_offert: existante?.premier_echange_offert ?? false,
    photo_url: existante?.photo_url ?? '',
    portfolio: existante?.portfolio?.length ? existante.portfolio : [''],
  });
  const maj = (p: Partial<Annonce>) => setA((x) => ({ ...x, ...p }));
  const bascule = (liste: string[], v: string) => (liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v]);

  function verifier(i: number): string {
    if (i === 0 && !a.metiers.length) return 'Choisissez au moins un métier.';
    if (i === 1 && a.titre.trim().length < 40) return 'Votre titre doit faire au moins 40 caractères.';
    if (i === 2 && a.bio.trim().length < 80) return 'Présentez-vous en au moins 80 caractères.';
    if (i === 3 && !a.ville.trim() && !a.a_distance) return 'Indiquez votre ville ou cochez « à distance ».';
    if (i === 3 && !(Number(a.tarif_min) > 0)) return `Indiquez votre prix par ${uniteTarif(a.metiers)}. Les entreprises choisissent d'abord sur le prix.`;
    if (i === 4 && !a.photo_url) return 'Ajoutez votre photo : les entreprises veulent voir à qui elles parlent.';
    if (i === 4 && !prenom.trim()) return 'Indiquez votre prénom.';
    if (i === 4 && telephone.replace(/\D/g, '').length < 6) return 'Indiquez votre téléphone (partagé seulement après acceptation).';
    return '';
  }

  function suivant() {
    const e = verifier(etape);
    setErreur(e);
    if (!e) setEtape(etape + 1);
  }

  async function publier() {
    for (let i = 0; i < TITRES.length; i++) {
      const e = verifier(i);
      if (e) {
        setEtape(i);
        return setErreur(e);
      }
    }
    setOccupe(true);
    const supabase = createClient();
    await supabase.from('profiles').update({ prenom: prenom.trim(), telephone: telephone.trim() }).eq('id', userId);
    const slug =
      a.slug || `${slugify(`${prenom}-${metierLabel(a.metiers[0])}-${a.ville || 'a-distance'}`)}-${Math.random().toString(36).slice(2, 6)}`;
    const ligne = {
      communicant_id: userId,
      slug,
      prenom: prenom.trim(),
      titre: a.titre.trim(),
      metiers: a.metiers,
      secteurs: a.secteurs,
      bio: a.bio.trim(),
      methode: a.methode.trim() || null,
      ville: a.ville.trim() || null,
      a_distance: a.a_distance,
      se_deplace: a.se_deplace,
      tarif_min: a.tarif_min ? Math.round(Number(a.tarif_min)) : null,
      premier_echange_offert: a.premier_echange_offert,
      photo_url: a.photo_url || null,
      portfolio: a.portfolio.map((u) => u.trim()).filter(Boolean).map((u) => (/^https?:\/\//i.test(u) ? u.replace(/^https?:\/\//i, 'https://') : `https://${u}`)),
      statut: 'publiee',
    };
    const { error } = await supabase.from('annonces').upsert(ligne, { onConflict: 'communicant_id' });
    setOccupe(false);
    if (error) return setErreur("La publication n'a pas marché. Réessayez.");
    suivre(existante ? 'annonce_modifiee' : 'annonce_publiee', { metiers: a.metiers, ville: a.ville || null, a_distance: a.a_distance });
    router.push(`/c/${slug}`);
    router.refresh();
  }

  return (
    <div>
      <p className="muted small">
        Étape {etape + 1} sur {TITRES.length}
      </p>
      <div className="progression" aria-hidden="true">
        {TITRES.map((t, i) => (
          <span key={t} className={i <= etape ? 'ok' : ''} />
        ))}
      </div>
      <h1 style={{ marginBottom: 20 }}>{TITRES[etape]}</h1>

      <div className="stack">
        {etape === 0 && (
          <>
            <div className="field">
              <span className="label">Ce que vous proposez</span>
              <div className="chips">
                {METIERS.map((m) => (
                  <button key={m.id} type="button" className="chip" aria-pressed={a.metiers.includes(m.id)} onClick={() => maj({ metiers: bascule(a.metiers, m.id) })}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="label">Les secteurs que vous connaissez</span>
              <span className="aide">Les entreprises cherchent quelqu&apos;un qui comprend déjà leur métier.</span>
              <div className="chips">
                {SECTEURS.map((s) => (
                  <button key={s} type="button" className="chip" aria-pressed={a.secteurs.includes(s)} onClick={() => maj({ secteurs: bascule(a.secteurs, s) })}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {etape === 1 && (
          <div className="field">
            <label htmlFor="titre">Le titre de votre annonce</label>
            <textarea id="titre" className="textarea" style={{ minHeight: 100 }} value={a.titre} maxLength={160} onChange={(e) => maj({ titre: e.target.value })} />
            <span className="aide">
              {a.titre.trim().length}/40 caractères minimum. Exemple : « Monteur vidéo pour artisans : je transforme les vidéos de votre téléphone en Reels prêts à publier ».
            </span>
          </div>
        )}

        {etape === 2 && (
          <>
            <div className="field">
              <label htmlFor="bio">À propos de vous</label>
              <textarea id="bio" className="textarea" value={a.bio} onChange={(e) => maj({ bio: e.target.value })} />
              <span className="aide">{a.bio.trim().length}/80 caractères minimum. Votre parcours, avec qui vous avez travaillé, ce que vous aimez faire.</span>
            </div>
            <div className="field">
              <label htmlFor="methode">Votre méthode</label>
              <textarea id="methode" className="textarea" value={a.methode} onChange={(e) => maj({ methode: e.target.value })} />
              <span className="aide">Comment se passe une collaboration avec vous, du premier échange à la publication.</span>
            </div>
          </>
        )}

        {etape === 3 && (
          <>
            <div className="field">
              <label htmlFor="ville">Votre ville</label>
              <input id="ville" className="input" value={a.ville} onChange={(e) => maj({ ville: e.target.value })} />
            </div>
            <label className="check">
              <input type="checkbox" checked={a.se_deplace} onChange={(e) => maj({ se_deplace: e.target.checked })} /> Je me déplace chez l&apos;entreprise
            </label>
            <label className="check">
              <input type="checkbox" checked={a.a_distance} onChange={(e) => maj({ a_distance: e.target.checked })} /> Je travaille aussi à distance
            </label>
            <div className="field">
              <label htmlFor="tarif">Votre prix par {uniteTarif(a.metiers)} (€)</label>
              <input id="tarif" className="input" inputMode="numeric" value={a.tarif_min} onChange={(e) => maj({ tarif_min: e.target.value.replace(/[^\d]/g, '') })} />
              <span className="aide">Un prix fixe, affiché tel quel sur votre annonce. C&apos;est ce qui fait choisir les entreprises.</span>
            </div>
            <label className="check">
              <input type="checkbox" checked={a.premier_echange_offert} onChange={(e) => maj({ premier_echange_offert: e.target.checked })} /> J&apos;offre le premier échange
            </label>
          </>
        )}

        {etape === 4 && (
          <>
            <PhotoUpload userId={userId} url={a.photo_url} prenom={prenom} onChange={(u) => maj({ photo_url: u })} />
            <div className="field">
              <span className="label">Vos réalisations</span>
              <span className="aide">Liens Instagram, TikTok, YouTube, Drive…</span>
              {a.portfolio.map((u, i) => (
                <input
                  key={i}
                  className="input"
                  value={u}
                  placeholder="https://"
                  onChange={(e) => maj({ portfolio: a.portfolio.map((x, j) => (j === i ? e.target.value : x)) })}
                />
              ))}
              {a.portfolio.length < 6 && (
                <button type="button" className="btn btn-ghost" onClick={() => maj({ portfolio: [...a.portfolio, ''] })}>
                  Ajouter un lien
                </button>
              )}
            </div>
            <div className="field">
              <label htmlFor="prenom">Votre prénom</label>
              <input id="prenom" className="input" value={prenom} onChange={(e) => setPrenom(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="tel">Votre téléphone</label>
              <input id="tel" className="input" type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} />
              <span className="aide">Jamais affiché : partagé uniquement avec les entreprises dont vous acceptez la demande.</span>
            </div>
          </>
        )}

        {erreur && <p className="erreur">{erreur}</p>}
        <div style={{ display: 'flex', gap: 10 }}>
          {etape > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setEtape(etape - 1)}>
              Retour
            </button>
          )}
          {etape < TITRES.length - 1 ? (
            <button type="button" className="btn btn-big" style={{ flex: 1 }} onClick={suivant}>
              Continuer
            </button>
          ) : (
            <button type="button" className="btn btn-big" style={{ flex: 1 }} onClick={publier} disabled={occupe}>
              {existante ? 'Enregistrer mon annonce' : 'Publier mon annonce'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
