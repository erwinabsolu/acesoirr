import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CHAMPS_CARTE, type AnnonceCarte } from '@/components/CarteCommunicant';
import { BoutonContacter, BoutonPartager } from '@/components/ContactModal';
import { BoutonRetour, TexteVoirPlus } from '@/components/FicheClient';
import { IconeCadeau, IconeChevronDroite, IconeEtoile, IconeInfo } from '@/components/Icones';
import { ReponseAvis } from '@/components/ReponseAvis';
import { ETAPE, METIERS, aCompleter, metierLabel, texteMetier, prixAffiche, uniteAuPluriel, uniteTarif, type Pack } from '@/lib/constantes';
import { notesPour } from '@/lib/notes';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type P = Promise<{ slug: string }>;

const PLURIELS: Record<string, string> = { monteur: 'Monteurs vidéo', videaste: 'Vidéastes', 'community-manager': 'Community managers' };

function formatHeures(h: number | null) {
  if (h == null) return '-';
  if (h < 1) return '< 1h';
  if (h < 48) return `${Math.round(h)}h`;
  return `${Math.round(h / 24)} j`;
}

async function charger(slug: string) {
  const supabase = await createClient();
  const { data: a } = await supabase.from('annonces').select('*').eq('slug', slug).eq('statut', 'publiee').maybeSingle();
  if (!a) return null;
  const metier = a.metiers?.[0] ?? '';
  const [{ data: avis }, { data: stats }, { data: auth }, { data: similaires }] = await Promise.all([
    supabase.from('avis').select('id, auteur, note, commentaire, reponse, reponse_at, created_at').eq('annonce_id', a.id).order('created_at', { ascending: false }),
    supabase.rpc('stats_annonce', { p_annonce: a.id }),
    supabase.auth.getUser(),
    supabase
      .from('annonces')
      .select(CHAMPS_CARTE)
      .eq('statut', 'publiee')
      .not('tarif_min', 'is', null)
      .contains('metiers', [metier])
      .neq('id', a.id)
      .limit(6),
  ]);
  const autres = (similaires ?? []) as AnnonceCarte[];
  const notesAutres = await notesPour(supabase, autres.map((x) => x.id));
  const s = Array.isArray(stats) ? stats[0] : null;
  const user = auth.user;
  return {
    a,
    avis: avis ?? [],
    reponseH: s?.reponse_heures != null ? Number(s.reponse_heures) : null,
    entreprises: s?.entreprises ?? 0,
    connecte: !!user,
    estProprio: user?.id === a.communicant_id,
    autres,
    notesAutres,
  };
}

export async function generateMetadata({ params }: { params: P }) {
  const { slug } = await params;
  const r = await charger(slug);
  if (!r) return { title: 'Profil introuvable | acesoirr' };
  return { title: `${r.a.prenom}, ${metierLabel(r.a.metiers?.[0] ?? '')}${r.a.ville ? ` à ${r.a.ville}` : ''} | acesoirr`, description: r.a.titre };
}

export default async function Profil({ params }: { params: P }) {
  const { slug } = await params;
  const r = await charger(slug);
  if (!r) notFound();
  // Pas de prix = pas de fiche publique. Seul le communicant voit la sienne pour la completer.
  if (r.a.tarif_min == null && !r.estProprio) notFound();
  const { a, avis, reponseH, entreprises, connecte, estProprio, autres, notesAutres } = r;
  const metier: string = a.metiers?.[0] ?? '';
  const unite = uniteTarif(a.metiers);
  const packs = metier === 'community-manager' ? [] : ((a.packs ?? []) as Pack[]);
  const videos = (a.videos ?? []) as string[];
  const langues = (a.langues ?? []) as string[];
  const moyenne = avis.length ? Math.round((avis.reduce((s, x) => s + x.note, 0) / avis.length) * 10) / 10 : null;
  const date = (d: string) => new Date(d).toLocaleDateString('fr-FR');
  const prix = prixAffiche(a.tarif_min, a.metiers);
  const villeRecherche = a.ville ? `&ville=${encodeURIComponent(a.ville)}` : '';

  const noteLigne = moyenne ? (
    <>
      <IconeEtoile size={20} /> <strong>{String(moyenne).replace('.', ',')}</strong>{' '}
      <span className="gris">
        ({avis.length} évaluation{avis.length > 1 ? 's' : ''})
      </span>
    </>
  ) : (
    <span className="gris">Nouveau sur acesoirr</span>
  );

  return (
    <main className="fiche-page">
      {/* 1. Photo plein cadre, retour, partage, 1er echange offert */}
      <div className="fiche-hero">
        {a.photo_url ? (
          <img src={a.photo_url} alt={`Photo de ${a.prenom}`} />
        ) : estProprio ? (
          <Link href={`/espace/annonce?etape=${ETAPE.photo}`} className="photo-vide-lien">
            + Ajouter ma photo
          </Link>
        ) : (
          <div className="fiche-hero-vide" />
        )}
        <div className="fiche-hero-outils">
          <BoutonRetour />
          <span className="rond-blanc">
            <BoutonPartager titre={`${a.prenom} sur acesoirr`} />
          </span>
        </div>
        {a.premier_echange_offert && (
          <span className="badge-offert">
            <IconeCadeau size={22} /> 1<sup>er</sup> échange offert
          </span>
        )}
      </div>

      <div className="fiche-feuille">
        {estProprio && (
          <div className="bandeau-proprio">
            <span>C&apos;est votre annonce : voici ce que voient les entreprises.</span>
            <Link href="/espace/annonce" className="lien">
              Modifier
            </Link>
          </div>
        )}
        {estProprio && aCompleter(a).length > 0 && (
          <div className="a-completer">
            <strong>Complétez votre fiche pour être choisi plus souvent</strong>
            {aCompleter(a).map((x) => (
              <Link key={x.label} href={`/espace/annonce?etape=${x.etape}`}>
                + {x.label}
              </Link>
            ))}
          </div>
        )}

        {/* 2. Prenom, note */}
        <h1 className="fiche-nom">{a.prenom}</h1>
        <a href="#avis" className="fiche-note">
          {noteLigne}
        </a>

        {/* 3. Prix, reponse, entreprises */}
        <div className="fiche-stats">
          <div>
            <strong>{a.tarif_min != null ? `${a.tarif_min}€` : <Link href={`/espace/annonce?etape=${ETAPE.prix}`}>À renseigner</Link>}</strong>
            <span>Par {unite}</span>
          </div>
          <div>
            <strong>{formatHeures(reponseH)}</strong>
            <span>Réponse</span>
          </div>
          <div>
            <strong>{entreprises > 50 ? '50+' : entreprises}</strong>
            <span>Entreprises</span>
          </div>
        </div>

        {/* 4. Titre */}
        <h2 className="fiche-titre">{a.titre}</h2>

        {/* 5. Metier et secteurs */}
        <div className="fiche-chips">
          {metier && (
            <Link href={`/recherche?metier=${metier}`} className="chip-rose">
              {metierLabel(metier)}
            </Link>
          )}
          {(a.secteurs ?? []).map((s: string) => (
            <span key={s} className="chip-rose">
              {s}
            </span>
          ))}
        </div>

        {/* 6. Lieux */}
        <h2 className="fiche-h2">Lieux de la prestation</h2>
        <div className="fiche-boite">
          {a.se_deplace && (
            <div>
              <strong>Chez vous :</strong>
              <p>{a.ville ? `${a.ville} et alentours` : 'Se déplace'}</p>
            </div>
          )}
          {!a.se_deplace && a.ville && (
            <div>
              <strong>Basé à :</strong>
              <p>{a.ville}</p>
            </div>
          )}
          {a.a_distance && (
            <div>
              <strong>À distance</strong>
            </div>
          )}
        </div>

        {/* 7. A propos de la personne */}
        {a.bio?.trim() && (
          <>
            <h2 className="fiche-h2">À propos de {a.prenom}</h2>
            <TexteVoirPlus titre={`À propos de ${a.prenom}`} texte={a.bio} />
          </>
        )}

        {/* 8. A propos de la prestation */}
        {(a.methode || a.delai_livraison || langues.length > 0) && (
          <>
            <h2 className="fiche-h2">À propos de la prestation</h2>
            <div className="fiche-pills">
              {a.delai_livraison && <span className="pill-contour">{texteMetier(metier).pill(a.delai_livraison)}</span>}
              {langues.length > 0 && (
                <span className="pill-contour">
                  {langues.slice(0, 3).join(' · ')}
                  {langues.length > 3 && <span className="gris"> +{langues.length - 3}</span>}
                </span>
              )}
            </div>
            {a.methode && <TexteVoirPlus titre="À propos de la prestation" texte={a.methode} />}
          </>
        )}

        {/* 9. Avis */}
        <div className="fiche-avis-tete" id="avis">
          <h2 className="fiche-h2">
            Avis{' '}
            <span title="Seules les entreprises dont la demande a été acceptée peuvent laisser un avis.">
              <IconeInfo size={26} />
            </span>
          </h2>
          {moyenne && (
            <span className="pastille-jaune">
              <IconeEtoile size={18} /> <strong>{String(moyenne).replace('.', ',')}</strong>{' '}
              <span className="gris">
                ({avis.length} évaluation{avis.length > 1 ? 's' : ''})
              </span>
            </span>
          )}
        </div>
        {avis.length ? (
          <div className="carrousel">
            {avis.map((v) => (
              <div key={v.id} className="avis-carte-fiche">
                <div className="haut">
                  <span className="avatar-jaune">{v.auteur.slice(0, 1).toUpperCase()}</span>
                  <strong>{v.auteur}</strong>
                  <span className="gris small">{date(v.created_at)}</span>
                  <span className="note-chip">
                    <IconeEtoile size={14} /> {v.note}
                  </span>
                </div>
                <p>{v.commentaire}</p>
                {v.reponse ? (
                  <p className="reponse">
                    <strong>Réponse de {a.prenom} :</strong> {v.reponse}
                  </p>
                ) : (
                  estProprio && <ReponseAvis avisId={v.id} />
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="gris">Pas encore d&apos;avis. Seules les entreprises qui ont travaillé avec {a.prenom} peuvent en laisser un.</p>
        )}

        {/* 10. Tarifs */}
        <h2 className="fiche-h2">Tarifs</h2>
        <div className="fiche-boite">
          <div>
            <strong>Prix</strong>
            <p>{prix ?? 'À renseigner'}</p>
          </div>
          {packs.length > 0 && (
            <div>
              <strong>Packs</strong>
              {packs.map((p) => (
                <p key={`${p.quantite}-${p.prix}`}>
                  {p.quantite} {uniteAuPluriel(unite, p.quantite)} : {p.prix}€
                </p>
              ))}
            </div>
          )}
          {a.premier_echange_offert && (
            <div>
              <strong>1er échange offert</strong>
              <p>{a.premier_echange_duree ?? 'Oui'}</p>
            </div>
          )}
          {a.a_distance && (
            <div>
              <strong>À distance</strong>
              <p>
                {a.tarif_distance ?? a.tarif_min}€/{unite}
              </p>
            </div>
          )}
        </div>

        {/* 11. Precisions */}
        {a.precisions && (
          <div className="fiche-boite" style={{ marginTop: 'var(--s3)' }}>
            <div>
              <strong className="titre-boite">Précisions</strong>
              <p className="fiche-texte">{a.precisions}</p>
            </div>
          </div>
        )}

        {/* 12. Videos */}
        {videos.length > 0 && (
          <>
            <h2 className="fiche-h2">Vidéos de {a.prenom}</h2>
            <div className="fiche-videos">
              {videos.map((v) => (
                <video key={v} src={v} controls playsInline preload="metadata" />
              ))}
            </div>
          </>
        )}

        {/* 13. Profils similaires */}
        {autres.length > 0 && (
          <>
            <h2 className="fiche-h2">{PLURIELS[metier] ?? 'Profils'} similaires</h2>
            <div className="carrousel">
              {autres.map((x) => {
                const n = notesAutres.get(x.id);
                return (
                  <Link key={x.id} href={`/c/${x.slug}`} className="carte-similaire">
                    <div className="photo">
                      {x.photo_url ? <img src={x.photo_url} alt="" /> : <div className="vide" />}
                      <div className="legende">
                        <strong>{x.prenom}</strong>
                        <span>
                          {x.ville ?? ''}
                          {x.a_distance ? (x.ville ? ' & à distance' : 'À distance') : ''}
                        </span>
                      </div>
                    </div>
                    <div className="note">
                      {n ? (
                        <>
                          <IconeEtoile size={16} /> <strong>{String(n.moyenne).replace('.', ',')}</strong> ({n.nombre})
                        </>
                      ) : (
                        <span className="gris">Nouveau</span>
                      )}
                    </div>
                    <p className="titre">{x.titre}</p>
                    <p className="prix">
                      <strong>{prixAffiche(x.tarif_min, x.metiers)}</strong>
                      {x.premier_echange_offert && (
                        <span className="rouge">
                          {' '}
                          • 1<sup>er</sup> échange offert
                        </span>
                      )}
                    </p>
                  </Link>
                );
              })}
            </div>
          </>
        )}

        {/* 14. Liens de navigation */}
        <nav className="fiche-liens" aria-label="Autres recherches">
          <Link href="/">
            acesoirr <IconeChevronDroite size={20} />
          </Link>
          {METIERS.map((m) => (
            <Link key={m.id} href={`/recherche?metier=${m.id}${villeRecherche}`}>
              {PLURIELS[m.id]}
              {a.ville ? ` à ${a.ville}` : ''} <IconeChevronDroite size={20} />
            </Link>
          ))}
        </nav>
      </div>

      {/* 15. Barre du bas : photo, note, prix, Contacter */}
      <div className="fiche-barre">
        <div className="fiche-barre-haut">
          {a.photo_url ? <img src={a.photo_url} alt="" /> : <span className="mini-vide" />}
          <div>
            <div className="ligne-note">{noteLigne}</div>
            <div className="ligne-prix">
              <strong>{prix ?? '-'}</strong>
              {a.premier_echange_offert && (
                <span className="rouge">
                  {' '}
                  1<sup>er</sup> échange offert
                </span>
              )}
            </div>
          </div>
        </div>
        {estProprio ? (
          <Link href="/espace/annonce" className="btn btn-big btn-block">
            Modifier mon annonce
          </Link>
        ) : (
          <Suspense>
            <BoutonContacter slug={a.slug} prenom={a.prenom} photo={a.photo_url} note={moyenne} connecte={connecte} auto />
          </Suspense>
        )}
      </div>
    </main>
  );
}
