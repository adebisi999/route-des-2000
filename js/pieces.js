// Pièces dessinées pour Route des 2000 : formes simples (socle, corps, tête),
// style « plat » avec un contour épais. Repère : carré de 45 × 45.
// Chaque pièce est une liste d'éléments SVG ; la classe "d" marque un détail
// (dessiné dans la couleur opposée pour rester lisible).

const BASE = '<rect x="10" y="36" width="25" height="5" rx="2"/>';

const SHAPES = {
  p: `${BASE}
    <path d="M16 36 L19 24.5 H26 L29 36 Z"/>
    <rect x="16.5" y="21" width="12" height="3.8" rx="1.8"/>
    <circle cx="22.5" cy="15.2" r="5.6"/>`,
  r: `${BASE}
    <path d="M14 36 L16 19.5 H29 L31 36 Z"/>
    <path d="M12 19.5 V9.5 H16.6 V13.3 H20.3 V9.5 H24.7 V13.3 H28.4 V9.5 H33 V19.5 Z"/>
    <path class="d" d="M16.5 24 H28.5"/>`,
  n: `${BASE}
    <path d="M14.5 36 L16.2 28.5 C16.5 25.5 18.3 23.4 20.6 21.4 L14.2 23 C11.9 23.6 10.2 21.8 11.1 19.9 L17 11.4 C18 9.9 19.2 8.9 20.6 8.3 L21.2 5.4 L23.8 7.9 C29.6 8.7 33.4 13.6 33.4 21.5 C33.4 28.2 31.3 32 31 36 Z"/>
    <circle class="d dot" cx="19.6" cy="13.6" r="1.3"/>
    <path class="d" d="M25.5 11.5 C28.5 14 29.6 18 29.3 23"/>`,
  b: `${BASE}
    <path d="M15 36 C16 30.5 17.8 27.4 19 25 H26 C27.2 27.4 29 30.5 30 36 Z"/>
    <rect x="16.8" y="21.5" width="11.4" height="3.8" rx="1.8"/>
    <path d="M22.5 7.5 C17.3 11.6 15.6 15.6 17 21.5 H28 C29.4 15.6 27.7 11.6 22.5 7.5 Z"/>
    <circle cx="22.5" cy="5.6" r="2.1"/>
    <path class="d" d="M24.8 11.6 L20.8 17.4"/>`,
  q: `${BASE}
    <path d="M13 36 L15 26 H30 L32 36 Z"/>
    <path d="M14.6 26 L10.5 13 L15.2 19.6 L16.5 9 L20 18 L22.5 7.4 L25 18 L28.5 9 L29.8 19.6 L34.5 13 L30.4 26 Z"/>
    <circle cx="10.5" cy="12.6" r="2.1"/><circle cx="16.5" cy="8.6" r="2.1"/>
    <circle cx="22.5" cy="7" r="2.1"/><circle cx="28.5" cy="8.6" r="2.1"/>
    <circle cx="34.5" cy="12.6" r="2.1"/>
    <path class="d" d="M16 30 H29"/>`,
  k: `${BASE}
    <path d="M13.5 36 L15.5 26 H29.5 L31.5 36 Z"/>
    <path d="M12 18.5 C12 13.4 17.3 12.2 22.5 16.2 C27.7 12.2 33 13.4 33 18.5 C33 22.2 30.6 24 29.5 26 H15.5 C14.4 24 12 22.2 12 18.5 Z"/>
    <rect x="21.2" y="3.8" width="2.6" height="11" rx="0.8"/>
    <rect x="18.2" y="6.6" width="8.6" height="2.6" rx="0.8"/>
    <path class="d" d="M16 30 H29"/>`,
};

/** <symbol> de chaque pièce (« wP », « bN »…), à placer une fois dans un <defs>. */
export function pieceSymbols() {
  let out = '';
  for (const [type, shape] of Object.entries(SHAPES))
    for (const color of ['w', 'b'])
      out += `<symbol id="pc-${color}${type.toUpperCase()}" viewBox="0 0 45 45"><g class="pc pc-${color}">${shape}</g></symbol>`;
  return out;
}

/** Une pièce seule, en SVG autonome (pour les boutons, la promotion, les listes). */
export function pieceSvg(color, type, size = 44) {
  return `<svg class="piece-icon" width="${size}" height="${size}" viewBox="0 0 45 45" aria-hidden="true"><g class="pc pc-${color}">${SHAPES[type]}</g></svg>`;
}
