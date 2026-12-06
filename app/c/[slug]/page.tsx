import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { BoutonContacter, BoutonPartager } from '@/components/ContactModal';
import { IconeEtoile, IconeMaison, IconeLieu, IconeVisio } from '@/components/Icones';
import { ReponseAvis } from '@/components/ReponseAvis';
import { metierLabel, prixAffiche } from '@/lib/constantes';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type P = Promise<{ slug: string }>;

function lienPropre(u: string) {
  const sans = u.replace(/^(https?:\/\/)+/i, '');
  return { href: `https://${sans}`, texte: sans };
}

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
  const [{ data: avis }, { data: stats }, { data: auth }] = await Promise.all([
    supabase.from('avis').select('id, auteur, note, commentaire, reponse, reponse_at, created_at').eq('annonce_id', a.id).order('created_at', { ascending: false }),
    supabase.rpc('stats_annonce', { p_annonce: a.id }),
    supabase.auth.getUser(),
  ]);
  const s = Array.isArray(stats) ? stats[0] : null;
  const user = auth.user;
  return {
    a,
    avis: avis ?? [],
    reponseH: s?.reponse_heures != null ? Number(s.reponse_heures) : null,
    entreprises: s?.entreprises ?? 0,
    connecte: !!user,
    estProprio: user?.id === a.communicant_id,
  };
}

export async function generateMetadata({ params }: { params: P }) {
  const { slug } = await params;
  const r = await charger(slug);
  if (!r) return { title: 'Profil introuvable | acesoirr' };
  return { title: `${r.a.prenom}, ${r.a.metiers.map(metierLabel).join(', ')} | acesoirr`, description: r.a.titre };
}

export default async function Profil({ params }: { params: P }) {
  const { slug } = await params;
  const r = await charger(slug);
  if (!r) notFound();
  // Pas de prix = pas de fiche publique. Seul le communicant voit la sienne pour la completer.
  if (r.a.tarif_min == null && !r.estProprio) notFound();
  const { a, avis, reponseH, entreprises, connecte, estProprio } = r;
  const moyenne = avis.length ? Math.round((avis.reduce((s, x) => s + x.note, 0) / avis.length) * 10) / 10 : null;
  const date = (d: string) => new Date(d).toLocaleDateString('fr-FR');

  const cta = (auto: boolean) =>
    estProprio ? (
      <Link href="/espace/annonce" className="btn btn-big btn-block">
        Modifier mon annonce
      </Link>
    ) : (
      <Suspense>
        <BoutonContacter slug={a.slug} prenom={a.prenom} photo={a.photo_url} note={moyenne} connecte={connecte} auto={auto} />
      </Suspense>
    );

  return (
    <main>
      {estProprio && (
        <div className="wrap" style={{ marginTop: 16 }}>
          <div className="bandeau-proprio">
            <span>C&apos;est votre annonce : voici ce que voient les entreprises.</span>
            <Link href="/espace" className="lien">
              Mes demandes reçues
            </Link>
          </div>
        </div>
      )}
      <div className="profil">
        <article>
          <div className="chips">
            {a.metiers.map((m: string) => (
              <Link key={m} href={`/recherche?metier=${m}`} className="tag">
                {metierLabel(m)}
              </Link>
            ))}
            {(a.secteurs ?? []).map((s: string) => (
              <span key={s} className="tag">
                {s}
              </span>
            ))}
          </div>
          <h1>{a.titre}</h1>

          <h2 style={{ marginTop: 0 }}>Lieux de la prestation</h2>
          <div className="lieux">
            {a.se_deplace && (
              <span>
                <IconeMaison size={20} /> Chez vous
              </span>
            )}
            {a.a_distance && (
              <span>
                <IconeVisio size={20} /> À distance
              </span>
            )}
            {a.ville && (
              <span>
                <IconeLieu size={20} /> {a.ville}
              </span>
            )}
          </div>

          <h2>À propos de {a.prenom}</h2>
          <p className="texte">{a.bio}</p>

          {a.methode && (
            <>
              <h2>Sa méthode</h2>
              <p className="texte">{a.methode}</p>
            </>
          )}

          {a.portfolio?.length > 0 && (
            <>
              <h2>Ses réalisations</h2>
              <div className="portfolio">
                {a.portfolio.map((u: string) => {
                  const l = lienPropre(u);
                  return (
                    <a key={u} href={l.href} target="_blank" rel="noopener noreferrer nofollow">
                      {l.texte}
                    </a>
                  );
                })}
              </div>
            </>
          )}

          <div className="avis-tete">
            <h2>Avis</h2>
            {moyenne && (
              <span className="pastille-note">
                <IconeEtoile size={18} /> {moyenne} ({avis.length} avis)
              </span>
            )}
          </div>
          {avis.length ? (
            avis.map((v) => (
              <div key={v.id}>
                <div className="avis-carte">
                  <div className="haut">
                    <span className="avatar">{v.auteur.slice(0, 1).toUpperCase()}</span>
                    <strong>{v.auteur}</strong>
                    <span className="date">{date(v.created_at)}</span>
                    <span className="note-avis">
                      <IconeEtoile size={14} /> {v.note}
                    </span>
                  </div>
                  <p className="texte" style={{ fontSize: 17 }}>
                    {v.commentaire}
                  </p>
                </div>
                {v.reponse ? (
                  <div className="avis-reponse">
                    <div className="haut">
                      {a.photo_url ? <img src={a.photo_url} alt="" /> : <span className="mini" />}
                      <div>
                        Réponse de {a.prenom} :
                        <div className="small muted" style={{ fontWeight: 400 }}>
                          {v.reponse_at ? date(v.reponse_at) : ''}
                        </div>
                      </div>
                    </div>
                    <p className="texte" style={{ fontSize: 17 }}>
                      {v.reponse}
                    </p>
                  </div>
                ) : (
                  estProprio && <ReponseAvis avisId={v.id} />
                )}
              </div>
            ))
          ) : (
            <p className="muted">Pas encore d&apos;avis. Soyez la première entreprise à travailler avec {a.prenom}.</p>
          )}
        </article>

        <aside className="colonne-fiche">
          <div className="fiche">
            <div className="outils">
              <BoutonPartager titre={`${a.prenom} sur acesoirr`} />
            </div>
            {a.photo_url ? (
              <img className="photo" src={a.photo_url} alt={`Photo de ${a.prenom}`} />
            ) : estProprio ? (
              <Link href="/espace/annonce?etape=5" className="photo-vide-lien">
                + Ajouter ma photo
              </Link>
            ) : (
              <div className="photo" />
            )}
            <div className="nom">{a.prenom}</div>
            {moyenne ? (
              <span className="note">
                <IconeEtoile size={18} /> {moyenne} <span className="souligne small">({avis.length} avis)</span>
              </span>
            ) : (
              <span className="muted">Nouveau sur acesoirr</span>
            )}
            <div className="stats">
              <div>
                <span>Prix</span>
                <strong>
                  {a.tarif_min != null ? (
                    prixAffiche(a.tarif_min, a.metiers)
                  ) : (
                    <Link href="/espace/annonce?etape=4">À renseigner</Link>
                  )}
                </strong>
              </div>
              <div>
                <span>Réponse</span>
                <strong>{formatHeures(reponseH)}</strong>
              </div>
              <div>
                <span>Entreprises</span>
                <strong>{entreprises > 50 ? '50+' : entreprises}</strong>
              </div>
            </div>
            {cta(true)}
            {a.premier_echange_offert && <div className="offert">1er échange offert</div>}
          </div>
        </aside>
      </div>
      <div className="cta-mobile">{cta(false)}</div>
    </main>
  );
}
