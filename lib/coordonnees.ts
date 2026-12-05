// Meme regle que le declencheur en base : pas de coordonnees avant acceptation.
export function contientCoordonnees(texte: string) {
  return (
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(texte) ||
    /(\+33|0)[\s.-]?[1-9]([\s.-]?[0-9]{2}){4}/.test(texte) ||
    /(\+32|0032)[\s.-]?[1-9]([\s.-]?[0-9]){7,8}/.test(texte) ||
    /\b0[1-9][0-9]?([\s./-]?[0-9]{2,3}){3}\b/.test(texte) ||
    /(https?:\/\/|www\.)/i.test(texte)
  );
}
