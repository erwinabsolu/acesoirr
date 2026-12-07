export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jetyrzlyiamadlsckpxh.supabase.co';
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable__sn0dtruExlb-Urr4sE55A_d6waUWy0';

export const PASS = {
  nom: 'Pass entreprise',
  prixCentimes: 7900,
  prixAffiche: '79 €',
  lookupKey: 'acesoirr_pass_entreprise_mensuel_79',
};

// Un seul metier : le monteur. Le blocage le plus frequent chez les dirigeants interroges
// est le montage des videos deja tournees. Le montage se fait a distance.
export const METIERS = [{ id: 'monteur', label: 'Monteur vidéo' }] as const;

export const SECTEURS = [
  'Automobile',
  'Artisanat et BTP',
  'Transport et logistique',
  'Sport et coaching',
  'Restauration',
  'Beauté et bien-être',
  'Commerce',
  'Services aux entreprises',
  'Immobilier',
  'Santé',
] as const;

export const TYPES_PROJET = [
  'Monter des vidéos déjà tournées',
  'Tourner et monter des vidéos',
  'Gérer mes réseaux sociaux',
  'Photos de mon activité',
  'Autre',
] as const;

export const BUDGETS = [
  'Moins de 200 €',
  '200 à 500 €',
  '500 à 1 000 €',
  '1 000 à 2 000 €',
  'Plus de 2 000 €',
  'Je ne sais pas encore',
] as const;

export const DELAIS = [
  'Cette semaine',
  'Ce mois-ci',
  'Dans les 3 mois',
  'Pas de date précise',
] as const;

// Un prix fixe, une unite par metier. Pas de devis, pas de « a partir de ».
const UNITES: Record<string, string> = {
  videaste: 'vidéo',
  monteur: 'vidéo',
  'motion-designer': 'vidéo',
  photographe: 'séance',
  graphiste: 'visuel',
  'community-manager': 'mois',
};

export function uniteTarif(metiers: readonly string[] | null | undefined) {
  return UNITES[metiers?.[0] ?? ''] ?? 'vidéo';
}

export function prixAffiche(tarif: number | null | undefined, metiers: readonly string[] | null | undefined) {
  return tarif == null ? null : `${tarif} €/${uniteTarif(metiers)}`;
}

export const LANGUES = ['Français', 'Anglais', 'Néerlandais', 'Arabe', 'Espagnol', 'Portugais', 'Allemand', 'Italien'] as const;
export const DELAIS_LIVRAISON = ['24 h', '48 h', '3 jours', '1 semaine'] as const;
export const DUREES_ECHANGE = ['15 min', '30 min', '1 h'] as const;

export type Pack = { quantite: number; prix: number };

export function uniteAuPluriel(unite: string, n: number) {
  if (n <= 1) return unite;
  return unite === 'mois' ? 'mois' : `${unite}s`;
}

export function metierLabel(id: string) {
  return METIERS.find((m) => m.id === id)?.label ?? id;
}

export function slugify(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

// PostHog (cle de projet publique, sans risque cote navigateur). Projet partage : chaque evenement porte site=acesoirr.
export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || 'phc_nMUPNneGqwbXCj32nVmxKdCgnq6ipmEEXeeHhhntkg9j';
export const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com';

// Ce qui reste a remplir apres l'inscription. etape = numero dans /espace/annonce?etape=N.
export const ETAPE = { metier: 1, lieu: 2, prix: 3, titre: 4, photo: 5, bio: 6, prestation: 7, liens: 8 } as const;
export function aCompleter(a: Record<string, any>) {
  const l: { label: string; etape: number }[] = [];
  if (!a.bio?.trim()) l.push({ label: 'À propos de vous', etape: ETAPE.bio });
  if (!a.methode?.trim() || !a.delai_livraison) l.push({ label: 'Votre prestation', etape: ETAPE.prestation });
  if (!a.secteurs?.length) l.push({ label: 'Vos secteurs', etape: ETAPE.metier });
  const cm = a.metiers?.[0] === 'community-manager';
  if (!a.premier_echange_offert && (cm || !a.packs?.length))
    l.push({ label: cm ? texteMetier(a.metiers?.[0]).offre : `Packs et ${texteMetier(a.metiers?.[0]).offre}`, etape: ETAPE.prix });
  return l;
}

// Textes qui changent selon le metier (un CM ne "livre" pas une video, il fait vivre un compte).
type TexteMetier = { offre: string; caseOffre: string; offreDuree: boolean; titre: string; prestation: string; rythmeLabel: string; rythmes: string[]; pill: (v: string) => string };
const VIDEO = { rythmeLabel: 'Délai de livraison', rythmes: ['24 h', '48 h', '3 jours', '1 semaine'], pill: (v: string) => `Livré en ${v}` };
export const TEXTES_METIER: Record<string, TexteMetier> = {
  monteur: {
    ...VIDEO,
    offre: '1er montage offert',
    caseOffre: "J'offre le premier montage",
    offreDuree: false,
    titre: '« Je monte les vidéos de votre téléphone en réels prêts à publier »',
    prestation: "Comment ça se passe : ce que l'entreprise vous envoie (vidéos brutes, logo), ce que vous livrez, combien de retouches.",
  },
  videaste: {
    ...VIDEO,
    offre: '1re vidéo offerte',
    caseOffre: "J'offre la première vidéo",
    offreDuree: false,
    titre: '« Je viens filmer votre activité et je vous livre des vidéos prêtes à publier »',
    prestation: 'Comment ça se passe : le tournage sur place, sa durée, ce que vous livrez, combien de retouches.',
  },
  'community-manager': {
    offre: '1er échange offert',
    caseOffre: "J'offre le premier échange",
    offreDuree: true,
    titre: '« Je fais vivre votre compte Instagram pendant que vous travaillez »',
    prestation:
      "Comment vous gérez le compte : ce que l'entreprise vous envoie, ce que vous publiez, qui valide avant publication, si vous répondez aux commentaires, le bilan chaque mois.",
    rythmeLabel: 'Rythme de publication',
    rythmes: ['2 posts par semaine', '3 posts par semaine', '5 posts par semaine', '1 post par jour'],
    pill: (v: string) => v,
  },
};
export function texteMetier(m?: string) {
  return TEXTES_METIER[m ?? ''] ?? TEXTES_METIER.monteur;
}

// Seuls ces metiers sont visibles sur le site (les anciennes annonces CM restent en base mais masquees).
export const METIERS_IDS = METIERS.map((m) => m.id as string);

/** "automobile", "artisanat et BTP" : minuscule initiale seulement. */
export const enMinuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** "de Marc", "d'Eliot". */
export const deNom = (prenom: string) => (/^[aeiouyhàâéèêëîïôûü]/i.test(prenom) ? `d'${prenom}` : `de ${prenom}`);
