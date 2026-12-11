// Relie un problème Lichess (étiquettes d'ouverture de la partie + couleur de celui qui
// joue) à une ouverture du répertoire. Avec les Blancs, mes ouvertures « Blancs » ;
// avec les Noirs, mes ouvertures « Noirs ».

const RULES = [
  // [couleur de celui qui résout, test sur l'étiquette, id de l'ouverture]
  ['blancs', (t) => t.startsWith('Italian_Game_Evans_Gambit'), 'evans'],
  ['blancs', (t) => t.startsWith('Italian_Game_Scotch_Gambit') || t.startsWith('Scotch_Game'), 'ecossaise'],
  ['blancs', (t) => t.startsWith('Italian_Game'), 'italienne'],
  ['blancs', (t) => t.startsWith('Sicilian_Defense_Smith-Morra_Gambit'), 'smith-morra'],
  ['blancs', (t) => t.startsWith('French_Defense_Advance_Variation'), 'francaise-avance'],
  ['blancs', (t) => t.startsWith('Caro-Kann_Defense_Advance_Variation'), 'caro-kann-avance'],
  ['blancs', (t) => t.startsWith('Scandinavian_Defense'), 'contre-scandinave'],
  ['blancs', (t) => t.startsWith('Pirc_Defense') || t.startsWith('Modern_Defense'), 'contre-pirc-moderne'],
  ['noirs', (t) => t.startsWith('Scotch_Game_Goring_Gambit') || t.startsWith('Danish_Gambit') || t.startsWith('Center_Game') || t.startsWith('Kings_Gambit'), 'contre-gambits'],
  ['noirs', (t) => t.startsWith('Italian_Game_Scotch_Gambit') || t.startsWith('Scotch_Game'), 'contre-ecossaise'],
  ['noirs', (t) => t.startsWith('Italian_Game'), 'contre-italienne'],
  ['noirs', (t) => t.startsWith('Ruy_Lopez'), 'contre-espagnole'],
  ['noirs', (t) => t.startsWith('Queens_Gambit_Declined') && !/Albin|Chigorin|Marshall|Baltic|Austrian|Symmetrical/.test(t), 'gambit-dame-refuse'],
  ['noirs', (t) => /London_System/.test(t), 'contre-londres'],
  ['noirs', (t) => t.startsWith('English_Opening') || t.startsWith('Zukertort_Opening') || t.startsWith('Reti_Opening'), 'contre-c4-cf3'],
];

/** Id de l'ouverture du répertoire, ou null. On regarde l'étiquette la plus précise d'abord. */
export function openingOf(tags, couleur) {
  const sorted = [...tags].sort((a, b) => b.length - a.length);
  for (const t of sorted)
    for (const [c, test, id] of RULES)
      if (c === couleur && test(t)) {
        // Gambit Dame : une étiquette précise exclue (Albin…) ne doit pas retomber sur la famille.
        if (id === 'gambit-dame-refuse' && tags.some((x) => /Albin|Chigorin|Marshall|Baltic|Austrian|Symmetrical/.test(x))) return null;
        return id;
      }
  return null;
}
