// Icones au trait, sans dependance.
type P = { size?: number };
const base = (size = 22) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true });

export const IconeCamera = ({ size }: P) => (<svg {...base(size)}><path d="M15 10l5-3v10l-5-3z" /><rect x="3" y="6" width="12" height="12" rx="2" /></svg>);
export const IconeMontage = ({ size }: P) => (<svg {...base(size)}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12" /></svg>);
export const IconeReseaux = ({ size }: P) => (<svg {...base(size)}><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 18h4M9 8l2 2 4-4" /></svg>);
export const IconePhoto = ({ size }: P) => (<svg {...base(size)}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const IconeMotion = ({ size }: P) => (<svg {...base(size)}><path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z" /></svg>);
export const IconeGraphisme = ({ size }: P) => (<svg {...base(size)}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></svg>);
export const IconeMessage = ({ size }: P) => (<svg {...base(size)}><path d="M4 5h16v11H8l-4 4z" /></svg>);
export const IconePartage = ({ size }: P) => (<svg {...base(size)}><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 12v8h14v-8" /></svg>);
export const IconeRecherche = ({ size }: P) => (<svg {...base(size)}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>);
export const IconeLieu = ({ size }: P) => (<svg {...base(size)}><path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>);
export const IconeVisio = ({ size }: P) => (<svg {...base(size)}><rect x="2" y="7" width="13" height="10" rx="2" /><path d="M15 11l6-3v8l-6-3" /></svg>);
export const IconeMaison = ({ size }: P) => (<svg {...base(size)}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></svg>);
export const IconeFleche = ({ size }: P) => (<svg {...base(size)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconeRetour = ({ size }: P) => (<svg {...base(size)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const IconeCheck = ({ size }: P) => (<svg {...base(size)} strokeWidth={2.4}><path d="M5 12l5 5 9-10" /></svg>);
export const IconeEclair = ({ size }: P) => (<svg {...base(size)} fill="currentColor" stroke="none"><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>);
export const IconeCoeur = ({ size }: P) => (<svg {...base(size)} fill="currentColor" stroke="none"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" /></svg>);
export const IconeCadenas = ({ size }: P) => (<svg {...base(size)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>);
export const IconeEtoile = ({ size }: P) => (<svg {...base(size)} fill="currentColor" stroke="none"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.5l1.3-6.6L2.5 9.3l6.6-.8z" /></svg>);

export const ICONES_METIERS: Record<string, (p: P) => React.ReactElement> = {
  videaste: IconeCamera,
  monteur: IconeMontage,
  'community-manager': IconeReseaux,
  photographe: IconePhoto,
  'motion-designer': IconeMotion,
  graphiste: IconeGraphisme,
};
export const IconeCadeau = ({ size }: P) => (<svg {...base(size)}><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8 4a2 2 0 000 4h4zM12 8s1.5-4 4-4a2 2 0 010 4h-4z" /></svg>);
export const IconeInfo = ({ size }: P) => (<svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>);
export const IconeChevron = ({ size }: P) => (<svg {...base(size)}><path d="M6 9l6 6 6-6" /></svg>);
export const IconeChevronDroite = ({ size }: P) => (<svg {...base(size)}><path d="M9 6l6 6-6 6" /></svg>);
