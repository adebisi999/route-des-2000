// Coups en français simple : « Cavalier en f3 », « Fou prend en c6, échec », « Petit roque ».
// Fonctionne avec les objets « coup » de chess.js (piece, from, to, san, flags, promotion…).

export const PIECE_NAMES = { p: 'Pion', n: 'Cavalier', b: 'Fou', r: 'Tour', q: 'Dame', k: 'Roi' };

/** Notation française courte : N→C, B→F, R→T, Q→D, K→R. */
export function sanFr(san) {
  return san.replace(/[NBRQK]/g, (c) => ({ N: 'C', B: 'F', R: 'T', Q: 'D', K: 'R' })[c]);
}

/** Phrase complète pour un coup. */
export function moveFr(move) {
  let text;
  if (move.flags.includes('k')) text = 'Petit roque';
  else if (move.flags.includes('q')) text = 'Grand roque';
  else {
    const name = PIECE_NAMES[move.piece];
    const capture = move.flags.includes('c') || move.flags.includes('e');
    text = capture ? `${name} prend en ${move.to}` : `${name} en ${move.to}`;
    if (move.flags.includes('e')) text += ' (prise en passant)';
    if (move.promotion) text += `, devient ${PIECE_NAMES[move.promotion]}`;
  }
  if (move.san.endsWith('#')) text += ', échec et mat';
  else if (move.san.endsWith('+')) text += ', échec';
  return text;
}

/** Numéro de coup : « 3. » pour les Blancs, « 3… » pour les Noirs (ply = index du coup, 0 = 1er). */
export function moveNumber(ply) {
  const n = Math.floor(ply / 2) + 1;
  return ply % 2 === 0 ? `${n}.` : `${n}…`;
}
