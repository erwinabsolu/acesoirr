// Meme regle que le declencheur en base : aucune coordonnee avant acceptation
// (email, telephone FR/BE, lien, @compte, nom de domaine).
export function contientCoordonnees(texte: string) {
  return (
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(texte) ||
    /(\+33|0033|0)[\s.-]?[1-9]([\s.-]?[0-9]{2}){4}/.test(texte) ||
    /(\+32|0032)[\s.-]?[1-9]([\s.-]?[0-9]){7,8}/.test(texte) ||
    /\b0[1-9][0-9]?([\s./-]?[0-9]{2,3}){3}\b/.test(texte) ||
    /(https?:\/\/|www\.)/i.test(texte) ||
    /(^|[\s(])@[a-z0-9_.]{2,}/i.test(texte) ||
    /\b[a-z0-9-]+\.(com|fr|be|net|org|io|co|me|tv|ly|app|studio|eu)\b/i.test(texte)
  );
}
