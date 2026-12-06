// Meme regle que le declencheur en base : aucune coordonnee avant acceptation
// (email, telephone FR/BE, lien, @compte, nom de domaine).
const MOTIFS = [
  /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
  /(\+33|0033|0)[\s.-]?[1-9]([\s.-]?[0-9]{2}){4}/,
  /(\+32|0032)[\s.-]?[1-9]([\s.-]?[0-9]){7,8}/,
  /\b0[1-9][0-9]?([\s./-]?[0-9]{2,3}){3}\b/,
  /(https?:\/\/|www\.)\S*/i,
  /(^|[\s(])@[a-z0-9_.]{2,}/i,
  /\b[a-z0-9-]+\.(com|fr|be|net|org|io|co|me|tv|ly|app|studio|eu)\b/i,
];

// Renvoie le premier morceau interdit trouve, pour le montrer a l'utilisateur.
export function trouverCoordonnee(texte: string): string | null {
  for (const m of MOTIFS) {
    const r = texte.match(m);
    if (r) return r[0].trim();
  }
  return null;
}

export function contientCoordonnees(texte: string) {
  return trouverCoordonnee(texte) !== null;
}

export function messageCoordonnee(texte: string) {
  const t = trouverCoordonnee(texte);
  return t ? `Retirez « ${t} » du message : vos coordonnées sont transmises automatiquement quand la personne accepte.` : '';
}

// Nettoie un prenom ou un nom d'entreprise qui contiendrait une coordonnee (ex : email mis par l'autoremplissage).
export function sansCoordonnees(v: string | null | undefined) {
  return v && !contientCoordonnees(v) ? v : '';
}
