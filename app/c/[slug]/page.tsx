import Link from 'next/link';
import { notFound } from 'next/navigation';
import { metierLabel } from '@/lib/constantes';
import { createClient } from '@/lib/supabase/server';

function lienPropre(u: string) {
  const sans = u.replace(/^(https?:\/\/)+/i, '');
  return { href: `https://${sans}`, texte: sans };
}

export const dynamic = 'force-dynamic';

type P = Promise<{ slug: string }>;

async function charger(slug: string) {
  const supabase = await createClient();
  const { data: a } = await supabase.from('annonces').select('*').eq('slug', slug).eq('statut', 'publiee').maybeSingle();
  if (!a) return null;
  const { data: avis } = await supabase
    .from('avis')
    .select('id, auteur, note, commentaire, created_at')
    .eq('annonce_id', a.id)
    .order('created_at', { ascending: false });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { a, avis: avis ?? [], estProprio: user?.id === a.communicant_id };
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
  const { a, avis, estProprio } = r;
  const moyenne = avis.length ? Math.round((avis.reduce((s, x) => s + x.note, 0) / avis.length) * 10) / 10 : null;
  const lieu = [a.ville, a.se_deplace ? 'se déplace' : null, a.a_distance ? 'à distance' : null].filter(Boolean).join(' · ');
  const cta = estProprio ? (
    <Link href="/espace/annonce" className="btn btn-big btn-block">
      Modifier mon annonce
    </Link>
  ) : (
    <Link href={`/c/${a.slug}/contacter`} className="btn btn-big btn-block">
      Contacter {a.prenom}
    </Link>
  );

  return (
    <main className="wrap">
      {estProprio && (
        <div className="bandeau-proprio">
          <span>C&apos;est ton annonce : voici ce que voient les entreprises.</span>
          <Link href="/espace/annonce" className="lien">
            Modifier
          </Link>
        </div>
      )}
      <div className="profil">
        <aside className="fiche">
          {a.photo_url ? (
            <img className="photo" src={a.photo_url} alt={`Photo de ${a.prenom}`} />
          ) : estProprio ? (
            <Link href="/espace/annonce?etape=5" className="photo-vide-lien">
              + Ajouter ma photo
            </Link>
          ) : (
            <div className="photo" />
          )}
          <div>
            <div style={{ fontWeight: 800, fontSize: 24 }}>{a.prenom}</div>
            <div className="muted">{a.metiers.map(metierLabel).join(', ')}</div>
          </div>
          {a.premier_echange_offert && (
            <div>
              <span className="badge">1er échange offert</span>
            </div>
          )}
          <div className="ligne">
            <span className="muted">Tarif</span>
            <strong>{a.tarif_min != null ? `dès ${a.tarif_min} €` : 'Sur devis'}</strong>
          </div>
          {lieu && (
            <div className="ligne">
              <span className="muted">Zone</span>
              <strong style={{ textAlign: 'right' }}>{lieu}</strong>
            </div>
          )}
          <div className="ligne">
            <span className="muted">Avis</span>
            <strong>{moyenne ? `★ ${moyenne} (${avis.length})` : 'Nouveau'}</strong>
          </div>
          {cta}
          {estProprio ? (
            <Link href="/espace" className="btn btn-ghost btn-block">
              Mes demandes reçues
            </Link>
          ) : (
            <p className="aide">Ses coordonnées te sont transmises dès qu&apos;il accepte ta demande.</p>
          )}
        </aside>

        <article>
          <h1>{a.titre}</h1>
          {a.secteurs?.length > 0 && (
            <div className="chips" style={{ marginTop: 16 }}>
              {a.secteurs.map((s: string) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </div>
          )}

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

          <h2>Avis ({avis.length})</h2>
          {avis.length ? (
            avis.map((v) => (
              <div key={v.id} className="avis-item">
                <div>
                  <strong>{v.auteur}</strong> <span className="note" style={{ color: 'var(--red)' }}>{'★'.repeat(v.note)}</span>
                </div>
                <p className="texte" style={{ fontSize: 16, marginTop: 4 }}>
                  {v.commentaire}
                </p>
              </div>
            ))
          ) : (
            <p className="muted">Pas encore d&apos;avis. Sois la première entreprise à travailler avec {a.prenom}.</p>
          )}
        </article>
      </div>
      <div className="cta-mobile">{cta}</div>
    </main>
  );
}
