type Ville = readonly [string, readonly string[]];

export const VILLES_FRANCE: readonly Ville[] = [
  ['Paris', ['monteur', 'videaste']],
  ['Lyon', ['monteur', 'videaste']],
  ['Marseille', ['monteur', 'videaste']],
  ['Lille', ['monteur', 'videaste']],
  ['Bordeaux', ['monteur', 'videaste']],
  ['Toulouse', ['monteur', 'videaste']],
  ['Nantes', ['monteur', 'videaste']],
  ['Strasbourg', ['monteur', 'videaste']],
  ['Montpellier', ['monteur', 'videaste']],
];

export const VILLES_BELGIQUE: readonly Ville[] = [
  ['Bruxelles', ['monteur', 'videaste']],
  ['Liège', ['monteur', 'videaste']],
  ['Charleroi', ['monteur', 'videaste']],
  ['Namur', ['monteur', 'videaste']],
  ['Mons', ['monteur', 'videaste']],
  ['Wavre', ['monteur', 'videaste']],
];

export const PAYS = [
  { nom: 'France', villes: VILLES_FRANCE },
  { nom: 'Belgique', villes: VILLES_BELGIQUE },
] as const;
