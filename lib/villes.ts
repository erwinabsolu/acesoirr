type Ville = readonly [string, readonly string[]];

export const VILLES_FRANCE: readonly Ville[] = [
  ['Paris', ['monteur', 'videaste', 'community-manager']],
  ['Lyon', ['monteur', 'videaste', 'community-manager']],
  ['Marseille', ['monteur', 'videaste', 'community-manager']],
  ['Lille', ['monteur', 'videaste', 'community-manager']],
  ['Bordeaux', ['monteur', 'videaste', 'community-manager']],
  ['Toulouse', ['monteur', 'videaste', 'community-manager']],
  ['Nantes', ['monteur', 'videaste', 'community-manager']],
  ['Strasbourg', ['monteur', 'videaste', 'community-manager']],
  ['Montpellier', ['monteur', 'videaste', 'community-manager']],
];

export const VILLES_BELGIQUE: readonly Ville[] = [
  ['Bruxelles', ['monteur', 'videaste', 'community-manager']],
  ['Liège', ['monteur', 'videaste', 'community-manager']],
  ['Charleroi', ['monteur', 'videaste', 'community-manager']],
  ['Namur', ['monteur', 'videaste', 'community-manager']],
  ['Mons', ['monteur', 'videaste', 'community-manager']],
  ['Wavre', ['monteur', 'videaste', 'community-manager']],
];

export const PAYS = [
  { nom: 'France', villes: VILLES_FRANCE },
  { nom: 'Belgique', villes: VILLES_BELGIQUE },
] as const;
