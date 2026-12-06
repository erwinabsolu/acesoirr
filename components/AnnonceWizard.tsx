"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DUREES_ECHANGE,
  LANGUES,
  METIERS,
  SECTEURS,
  metierLabel,
  slugify,
  texteMetier,
  uniteAuPluriel,
  uniteTarif,
  type Pack,
} from "@/lib/constantes";
import { contientCoordonnees } from "@/lib/coordonnees";
import { suivre } from "@/components/Analytics";
import { createClient } from "@/lib/supabase/client";
import { PhotoUpload } from "@/components/PhotoUpload";
import { VideoUpload } from "@/components/VideoUpload";

type PackSaisi = { quantite: string; prix: string };

type Annonce = {
  slug?: string;
  titre: string;
  metiers: string[];
  secteurs: string[];
  bio: string;
  methode: string;
  langues: string[];
  delai_livraison: string;
  ville: string;
  a_distance: boolean;
  se_deplace: boolean;
  tarif_min: string;
  tarif_distance: string;
  packs: PackSaisi[];
  premier_echange_offert: boolean;
  premier_echange_duree: string;
  precisions: string;
  photo_url: string;
  videos: string[];
  liens: string[];
};

// Memes blocs que la fiche publique, dans le meme ordre.
// Inscription : les 5 premieres seulement (clair, rassurant, prix visible). Le reste se complete depuis l'espace.
const TITRES = [
  "Votre métier",
  "Où travaillez-vous ?",
  "Votre prix",
  "Le titre de votre annonce",
  "Votre photo",
  "À propos de vous",
  "À propos de votre prestation",
  "Vos vidéos",
];
const ESSENTIELLES = 5;

const MESSAGE_COORDONNEES =
  "Retirez téléphone, email, liens et @compte : ils sont transmis automatiquement quand vous acceptez une demande.";

export function AnnonceWizard({
  userId,
  prenom: prenomInitial,
  telephone: telInitial,
  existante,
  liensInitiaux,
  etapeInitiale = 0,
}: {
  userId: string;
  prenom: string;
  telephone: string;
  existante: Record<string, any> | null;
  liensInitiaux: string[];
  etapeInitiale?: number;
}) {
  const router = useRouter();
  const complet = !!existante;
  const nb = complet ? TITRES.length : ESSENTIELLES;
  const [etape, setEtape] = useState(
    Math.min(Math.max(etapeInitiale, 0), nb - 1),
  );
  const [prenom, setPrenom] = useState(prenomInitial);
  const [telephone, setTelephone] = useState(telInitial);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [a, setA] = useState<Annonce>({
    slug: existante?.slug,
    titre: existante?.titre ?? "",
    metiers: existante?.metiers?.slice(0, 1) ?? [],
    secteurs: existante?.secteurs ?? [],
    bio: existante?.bio ?? "",
    methode: existante?.methode ?? "",
    langues: existante?.langues?.length ? existante.langues : ["Français"],
    delai_livraison: existante?.delai_livraison ?? "",
    ville: existante?.ville ?? "",
    a_distance: existante?.a_distance ?? false,
    se_deplace: existante?.se_deplace ?? true,
    tarif_min:
      existante?.tarif_min != null ? String(existante.tarif_min) : "30",
    tarif_distance:
      existante?.tarif_distance != null ? String(existante.tarif_distance) : "",
    packs: ((existante?.packs ?? []) as Pack[]).map((p) => ({
      quantite: String(p.quantite),
      prix: String(p.prix),
    })),
    premier_echange_offert: existante?.premier_echange_offert ?? false,
    premier_echange_duree: existante?.premier_echange_duree ?? "30 min",
    precisions: existante?.precisions ?? "",
    photo_url: existante?.photo_url ?? "",
    videos: existante?.videos ?? [],
    liens: liensInitiaux.length ? liensInitiaux : [""],
  });
  const maj = (p: Partial<Annonce>) => setA((x) => ({ ...x, ...p }));
  const bascule = (liste: string[], v: string) =>
    liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v];
  const unite = uniteTarif(a.metiers);
  const tm = texteMetier(a.metiers[0]);
  // Packs de videos pour monteur et videaste ; un CM est au mois.
  const parVideo = a.metiers[0] !== "community-manager";
  const chiffres = (v: string) => v.replace(/[^\d]/g, "");

  function verifier(i: number): string {
    if (i === 0 && !a.metiers.length) return "Choisissez votre métier.";
    if (i === 1 && !a.ville.trim()) return "Indiquez votre ville.";
    if (i === 1 && !a.se_deplace && !a.a_distance)
      return "Cochez au moins une option : chez l’entreprise ou à distance.";
    if (i === 2 && !(Number(a.tarif_min) > 0))
      return `Indiquez un prix par ${unite} supérieur à 0 €.`;
    if (i === 2 && a.tarif_distance && !(Number(a.tarif_distance) > 0))
      return "Le prix à distance doit être supérieur à 0 €.";
    if (
      i === 2 &&
      a.packs.some(
        (p) =>
          (p.quantite || p.prix) &&
          !(Number(p.quantite) > 1 && Number(p.prix) > 0),
      )
    )
      return "Chaque pack doit avoir une quantité (2 ou plus) et un prix.";
    if (i === 2 && contientCoordonnees(a.precisions))
      return MESSAGE_COORDONNEES;
    if (i === 3 && a.titre.trim().length < 40)
      return "Votre titre doit faire au moins 40 caractères.";
    if (i === 3 && contientCoordonnees(a.titre)) return MESSAGE_COORDONNEES;
    if (i === 4 && !a.photo_url)
      return "Ajoutez votre photo : les entreprises veulent voir à qui elles parlent.";
    if (i === 4 && !prenom.trim()) return "Indiquez votre prénom.";
    if (i === 4 && telephone.replace(/\D/g, "").length < 6)
      return "Indiquez votre téléphone (partagé seulement après acceptation).";
    if (i === 5 && contientCoordonnees(a.bio)) return MESSAGE_COORDONNEES;
    if (i === 6 && contientCoordonnees(a.methode)) return MESSAGE_COORDONNEES;
    return "";
  }

  function suivant() {
    const e = verifier(etape);
    setErreur(e);
    if (!e) {
      setEtape(etape + 1);
      window.scrollTo(0, 0);
    }
  }

  async function publier() {
    for (let i = 0; i < nb; i++) {
      const e = verifier(i);
      if (e) {
        setEtape(i);
        return setErreur(e);
      }
    }
    setOccupe(true);
    const supabase = createClient();
    await supabase
      .from("profiles")
      .update({ prenom: prenom.trim(), telephone: telephone.trim() })
      .eq("id", userId);
    const slug =
      a.slug ||
      `${slugify(`${prenom}-${metierLabel(a.metiers[0])}-${a.ville || "a-distance"}`)}-${Math.random().toString(36).slice(2, 6)}`;
    const ligne = {
      communicant_id: userId,
      slug,
      prenom: prenom.trim(),
      titre: a.titre.trim(),
      metiers: a.metiers,
      secteurs: a.secteurs,
      bio: a.bio.trim(),
      methode: a.methode.trim(),
      langues: a.langues,
      delai_livraison: a.delai_livraison,
      ville: a.ville.trim(),
      a_distance: a.a_distance,
      se_deplace: a.se_deplace,
      tarif_min: Math.round(Number(a.tarif_min)),
      tarif_distance:
        a.a_distance && a.tarif_distance
          ? Math.round(Number(a.tarif_distance))
          : null,
      packs: (parVideo ? a.packs : [])
        .filter((p) => Number(p.quantite) > 1 && Number(p.prix) > 0)
        .map((p) => ({
          quantite: Math.round(Number(p.quantite)),
          prix: Math.round(Number(p.prix)),
        })),
      premier_echange_offert: a.premier_echange_offert,
      premier_echange_duree: a.premier_echange_offert
        ? a.premier_echange_duree
        : null,
      precisions: a.precisions.trim() || null,
      photo_url: a.photo_url,
      videos: a.videos,
      statut: "publiee",
    };
    const { error } = await supabase
      .from("annonces")
      .upsert(ligne, { onConflict: "communicant_id" });
    if (error) {
      setOccupe(false);
      return setErreur(
        error.message.includes("COORDONNEES")
          ? MESSAGE_COORDONNEES
          : "La publication n'a pas marché. Réessayez.",
      );
    }
    const liens = a.liens
      .map((u) => u.trim())
      .filter(Boolean)
      .map((u) =>
        /^https?:\/\//i.test(u)
          ? u.replace(/^https?:\/\//i, "https://")
          : `https://${u}`,
      );
    await supabase.from("annonces_liens").upsert({
      communicant_id: userId,
      liens,
      updated_at: new Date().toISOString(),
    });
    setOccupe(false);
    suivre(existante ? "annonce_modifiee" : "annonce_publiee", {
      metiers: a.metiers,
      ville: a.ville || null,
      a_distance: a.a_distance,
    });
    router.push(`/c/${slug}`);
    router.refresh();
  }

  return (
    <div>
      <p className="muted small">
        Étape {etape + 1} sur {nb}
      </p>
      <div className="progression" aria-hidden="true">
        {TITRES.slice(0, nb).map((t, i) => (
          <span key={t} className={i <= etape ? "ok" : ""} />
        ))}
      </div>
      <h1 style={{ marginBottom: 20 }}>{TITRES[etape]}</h1>

      <div className="stack">
        {etape === 0 && (
          <>
            <div className="field">
              <span className="label">Votre métier (un seul)</span>
              <div className="chips">
                {METIERS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="chip"
                    aria-pressed={a.metiers[0] === m.id}
                    onClick={() => maj({ metiers: [m.id] })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            {complet && (
              <div className="field">
                <span className="label">Les secteurs que vous connaissez</span>
                <span className="aide">
                  Les entreprises cherchent quelqu&apos;un qui comprend déjà
                  leur métier.
                </span>
                <div className="chips">
                  {SECTEURS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="chip"
                      aria-pressed={a.secteurs.includes(s)}
                      onClick={() => maj({ secteurs: bascule(a.secteurs, s) })}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {etape === 3 && (
          <div className="field">
            <textarea
              id="titre"
              aria-label="Le titre de votre annonce"
              className="textarea"
              style={{ minHeight: 100 }}
              value={a.titre}
              maxLength={160}
              onChange={(e) => maj({ titre: e.target.value })}
            />
            <span className="aide">
              {a.titre.trim().length}/40 caractères minimum. Exemple :{" "}
              {tm.titre}
            </span>
          </div>
        )}

        {etape === 5 && (
          <div className="field">
            <textarea
              id="bio"
              aria-label="À propos de vous"
              className="textarea"
              style={{ minHeight: 200 }}
              value={a.bio}
              onChange={(e) => maj({ bio: e.target.value })}
            />
            <span className="aide">
              Votre parcours, avec qui vous avez travaillé, ce que vous aimez
              faire. Pas de téléphone, d&apos;email, de lien ni de @compte.
            </span>
          </div>
        )}

        {etape === 6 && (
          <>
            <div className="field">
              <textarea
                id="methode"
                aria-label="À propos de votre prestation"
                className="textarea"
                style={{ minHeight: 200 }}
                value={a.methode}
                onChange={(e) => maj({ methode: e.target.value })}
              />
              <span className="aide">{tm.prestation}</span>
            </div>
            <div className="field">
              <span className="label">{tm.rythmeLabel}</span>
              <div className="chips">
                {tm.rythmes.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="chip"
                    aria-pressed={a.delai_livraison === d}
                    onClick={() => maj({ delai_livraison: d })}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="label">Langues parlées</span>
              <div className="chips">
                {LANGUES.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className="chip"
                    aria-pressed={a.langues.includes(l)}
                    onClick={() => maj({ langues: bascule(a.langues, l) })}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {etape === 1 && (
          <>
            <div className="field">
              <label htmlFor="ville">Votre ville</label>
              <input
                id="ville"
                className="input"
                value={a.ville}
                onChange={(e) => maj({ ville: e.target.value })}
                placeholder="Paris, Lyon, Bruxelles…"
              />
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={a.se_deplace}
                onChange={(e) => maj({ se_deplace: e.target.checked })}
              />{" "}
              Je me déplace chez l&apos;entreprise
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={a.a_distance}
                onChange={(e) => maj({ a_distance: e.target.checked })}
              />{" "}
              Je travaille à distance
            </label>
          </>
        )}

        {etape === 2 && (
          <>
            <div className="field">
              <label htmlFor="tarif">Votre prix par {unite} (€)</label>
              <input
                id="tarif"
                className="input"
                inputMode="numeric"
                value={a.tarif_min}
                onChange={(e) => maj({ tarif_min: chiffres(e.target.value) })}
              />
              <span className="aide">
                Un prix fixe, affiché tel quel. C&apos;est ce qui fait choisir
                les entreprises.
              </span>
            </div>
            {complet && (
              <>
                {a.a_distance && (
                  <div className="field">
                    <label htmlFor="tarif-distance">
                      Prix par {unite} à distance (€, facultatif)
                    </label>
                    <input
                      id="tarif-distance"
                      className="input"
                      inputMode="numeric"
                      value={a.tarif_distance}
                      placeholder={a.tarif_min}
                      onChange={(e) =>
                        maj({ tarif_distance: chiffres(e.target.value) })
                      }
                    />
                    <span className="aide">
                      Laissez vide si c&apos;est le même prix.
                    </span>
                  </div>
                )}
                {parVideo && (
                  <div className="field">
                    <span className="label">Vos packs (facultatif)</span>
                    <span className="aide">
                      Un prix pour plusieurs {uniteAuPluriel(unite, 2)}{" "}
                      d&apos;un coup. Exemple : 5 {uniteAuPluriel(unite, 5)}{" "}
                      pour 135 €.
                    </span>
                    {a.packs.map((p, i) => (
                      <div key={i} className="pack-ligne">
                        <input
                          className="input"
                          inputMode="numeric"
                          placeholder="Quantité"
                          aria-label="Quantité"
                          value={p.quantite}
                          onChange={(e) =>
                            maj({
                              packs: a.packs.map((x, j) =>
                                j === i
                                  ? { ...x, quantite: chiffres(e.target.value) }
                                  : x,
                              ),
                            })
                          }
                        />
                        <span>{uniteAuPluriel(unite, 2)} pour</span>
                        <input
                          className="input"
                          inputMode="numeric"
                          placeholder="Prix €"
                          aria-label="Prix du pack"
                          value={p.prix}
                          onChange={(e) =>
                            maj({
                              packs: a.packs.map((x, j) =>
                                j === i
                                  ? { ...x, prix: chiffres(e.target.value) }
                                  : x,
                              ),
                            })
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() =>
                            maj({ packs: a.packs.filter((_, j) => j !== i) })
                          }
                          aria-label="Retirer ce pack"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {a.packs.length < 3 && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() =>
                          maj({
                            packs: [...a.packs, { quantite: "", prix: "" }],
                          })
                        }
                      >
                        Ajouter un pack
                      </button>
                    )}
                  </div>
                )}
                <label className="check">
                  <input
                    type="checkbox"
                    checked={a.premier_echange_offert}
                    onChange={(e) =>
                      maj({ premier_echange_offert: e.target.checked })
                    }
                  />{" "}
                  J&apos;offre le premier échange
                </label>
                {a.premier_echange_offert && (
                  <div className="chips">
                    {DUREES_ECHANGE.map((d) => (
                      <button
                        key={d}
                        type="button"
                        className="chip"
                        aria-pressed={a.premier_echange_duree === d}
                        onClick={() => maj({ premier_echange_duree: d })}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}
                <div className="field">
                  <label htmlFor="precisions">Précisions (facultatif)</label>
                  <textarea
                    id="precisions"
                    className="textarea"
                    value={a.precisions}
                    onChange={(e) => maj({ precisions: e.target.value })}
                    placeholder="Ce qui est compris dans le prix, nombre de retouches, annulation, frais de déplacement…"
                  />
                </div>
              </>
            )}
          </>
        )}

        {etape === 4 && (
          <>
            <PhotoUpload
              userId={userId}
              url={a.photo_url}
              prenom={prenom}
              onChange={(u) => maj({ photo_url: u })}
            />
            <div className="field">
              <label htmlFor="prenom">Votre prénom</label>
              <input
                id="prenom"
                className="input"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="tel">Votre téléphone</label>
              <input
                id="tel"
                className="input"
                type="tel"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
              />
              <span className="aide">
                Jamais affiché : partagé uniquement avec les entreprises dont
                vous acceptez la demande.
              </span>
            </div>
          </>
        )}

        {etape === 7 && (
          <>
            <div className="field">
              <span className="label">Vos vidéos (3 maximum)</span>
              <span className="aide">
                Montrez votre travail directement ici. Les entreprises regardent
                vos vidéos sur votre fiche, sans voir vos comptes.
              </span>
              <VideoUpload
                userId={userId}
                videos={a.videos}
                onChange={(v) => maj({ videos: v })}
              />
            </div>
            <div className="field">
              <span className="label">Vos liens (facultatif)</span>
              <span className="aide">
                Instagram, TikTok, YouTube, site… Jamais affichés sur votre
                fiche : seule l&apos;entreprise dont vous acceptez la demande
                les voit.
              </span>
              {a.liens.map((u, i) => (
                <input
                  key={i}
                  className="input"
                  value={u}
                  placeholder="https://"
                  onChange={(e) =>
                    maj({
                      liens: a.liens.map((x, j) =>
                        j === i ? e.target.value : x,
                      ),
                    })
                  }
                />
              ))}
              {a.liens.length < 6 && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => maj({ liens: [...a.liens, ""] })}
                >
                  Ajouter un lien
                </button>
              )}
            </div>
          </>
        )}

        {erreur && <p className="erreur">{erreur}</p>}
        {complet ? (
          <div className="stack" style={{ gap: 10 }}>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ flex: 1 }}
                onClick={() => setEtape(etape - 1)}
                disabled={etape === 0}
              >
                Retour
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ flex: 1 }}
                onClick={suivant}
                disabled={etape === nb - 1}
              >
                Suivant
              </button>
            </div>
            <button
              type="button"
              className="btn btn-big btn-block"
              onClick={publier}
              disabled={occupe}
            >
              Enregistrer
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 10 }}>
            {etape > 0 && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setEtape(etape - 1)}
              >
                Retour
              </button>
            )}
            <button
              type="button"
              className="btn btn-big"
              style={{ flex: 1 }}
              onClick={etape === nb - 1 ? publier : suivant}
              disabled={occupe}
            >
              {etape === nb - 1 ? "Publier mon annonce" : "Continuer"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
