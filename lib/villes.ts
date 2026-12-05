type Ville = readonly [string, readonly string[]];

export const VILLES_FRANCE: readonly Ville[] = [
  ['Paris', ['monteur', 'videaste', 'community-manager']],
  ['Lyon', ['videaste', 'monteur', 'photographe']],
  ['Marseille', ['community-manager', 'videaste', 'monteur']],
  ['Lille', ['monteur', 'graphiste', 'videaste']],
  ['Bordeaux', ['videaste', 'community-manager', 'photographe']],
  ['Toulouse', ['monteur', 'videaste', 'motion-designer']],
  ['Nantes', ['community-manager', 'monteur', 'photographe']],
  ['Strasbourg', ['videaste', 'monteur', 'graphiste']],
  ['Montpellier', ['community-manager', 'videaste', 'monteur']],
];

export const VILLES_BELGIQUE: readonly Ville[] = [
  ['Bruxelles', ['monteur', 'videaste', 'community-manager']],
  ['Liège', ['videaste', 'monteur', 'photographe']],
  ['Charleroi', ['monteur', 'community-manager', 'videaste']],
  ['Namur', ['videaste', 'photographe', 'monteur']],
  ['Mons', ['community-manager', 'monteur', 'graphiste']],
  ['Wavre', ['monteur', 'videaste', 'motion-designer']],
];

export const PAYS = [
  { nom: 'France', villes: VILLES_FRANCE },
  { nom: 'Belgique', villes: VILLES_BELGIQUE },
] as const;
