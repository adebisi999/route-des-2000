// Outils partagés par les scripts de problèmes et par le test de vérification.

import { Chess } from '../../js/vendor/chess.js';

export const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const CATEGORIES = ['mat', 'combinaison', 'finale'];

export const uciToMove = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });

/** Matériel du camp `color` moins celui de l'adversaire. */
export function materialBalance(game, color) {
  let s = 0;
  for (const row of game.board()) for (const p of row) if (p) s += (p.color === color ? 1 : -1) * VALUE[p.type];
  return s;
}

export const roundElo = (r) => Math.min(3000, Math.max(1000, Math.round(r / 100) * 100));

/**
 * Rejoue un problème et dit s'il est valable.
 * p : { fen, solution:[uci mes coups], reponses:[uci coups adverses], categorie, coups }
 * Renvoie { ok, raison, fin } — fin : 'mat' | 'gain' (matériel +2 ou plus, ou promotion).
 */
export function checkProblem(p) {
  let g;
  try {
    g = new Chess(p.fen);
  } catch {
    return { ok: false, raison: 'FEN invalide' };
  }
  const me = g.turn();
  if (p.solution.length !== p.coups) return { ok: false, raison: 'nombre de coups faux' };
  if (p.reponses.length !== p.coups - 1) return { ok: false, raison: 'nombre de réponses fausses' };
  const start = materialBalance(g, me);
  let promoted = false;
  for (let i = 0; i < p.coups; i++) {
    for (const [uci, who] of [[p.solution[i], 'mon'], i < p.coups - 1 ? [p.reponses[i], 'son'] : null].filter(Boolean)) {
      let m;
      try {
        m = g.move(uciToMove(uci));
      } catch {
        return { ok: false, raison: `${who} coup ${i + 1} (${uci}) illégal` };
      }
      if (who === 'mon' && m.promotion) promoted = true;
      if (g.isGameOver() && !g.isCheckmate()) return { ok: false, raison: 'pat ou nulle pendant la solution' };
      if (g.isCheckmate() && !(who === 'mon' && i === p.coups - 1)) return { ok: false, raison: 'mat avant la fin de la solution' };
    }
  }
  if (g.isCheckmate()) return { ok: true, fin: 'mat' };
  if (p.categorie === 'mat') return { ok: false, raison: 'problème de mat qui ne finit pas par un mat' };
  const gain = materialBalance(g, me) - start;
  // Gain confirmé : au moins 2 points de matériel, ou une promotion qui tient.
  if (gain >= 2 || (promoted && gain >= 1)) return { ok: true, fin: 'gain', gain };
  return { ok: false, raison: `gain de matériel non confirmé (${gain >= 0 ? '+' : ''}${gain})` };
}

// ---- Explications en français à partir des thèmes Lichess ----

export const THEMES_FR = {
  fork: ['Fourchette', 'une pièce attaque deux cibles à la fois'],
  pin: ['Clouage', 'une pièce ne peut plus bouger sans exposer plus important derrière elle'],
  skewer: ['Enfilade', 'on attaque une grosse pièce, et celle de derrière tombe quand elle s’écarte'],
  discoveredAttack: ['Attaque à la découverte', 'une pièce s’écarte et démasque l’attaque d’une autre'],
  doubleCheck: ['Échec double', 'deux pièces donnent échec en même temps : seul le Roi peut bouger'],
  sacrifice: ['Sacrifice', 'on donne du matériel pour gagner davantage ensuite'],
  deflection: ['Déviation', 'on force une pièce adverse à quitter une case qu’elle défendait'],
  attraction: ['Attraction', 'on attire une pièce adverse (souvent le Roi) sur une mauvaise case'],
  clearance: ['Dégagement', 'on libère une case ou une ligne pour une autre pièce'],
  interference: ['Interception', 'une pièce se place entre deux pièces adverses et coupe leur liaison'],
  intermezzo: ['Coup intermédiaire', 'avant de reprendre, on joue d’abord un coup plus fort'],
  quietMove: ['Coup tranquille', 'un coup sans échec ni prise, mais qui crée une menace imparable'],
  xRayAttack: ['Rayons X', 'une pièce agit à travers une autre'],
  zugzwang: ['Zugzwang', 'l’adversaire doit jouer, et tout coup aggrave sa position'],
  trappedPiece: ['Pièce enfermée', 'une pièce adverse n’a plus de case et sera prise'],
  hangingPiece: ['Pièce en prise', 'une pièce adverse n’est pas défendue'],
  capturingDefender: ['Élimination du défenseur', 'on prend la pièce qui protégeait tout'],
  exposedKing: ['Roi exposé', 'le Roi adverse manque de protection'],
  kingsideAttack: ['Attaque à l’aile roi', 'les pièces se jettent sur le Roi roqué'],
  queensideAttack: ['Attaque à l’aile dame', 'l’attaque vise le Roi ou les pions de l’aile dame'],
  attackingF2F7: ['Attaque sur f7 (ou f2)', 'la case faible près du Roi cède'],
  backRankMate: ['Mat du couloir', 'le Roi est enfermé derrière ses propres pions'],
  smotheredMate: ['Mat à l’étouffée', 'le Cavalier mate un Roi entouré de ses propres pièces'],
  anastasiaMate: ['Mat d’Anastasia', 'Cavalier et Tour (ou Dame) enferment le Roi sur le bord'],
  arabianMate: ['Mat arabe', 'Tour et Cavalier matent le Roi dans le coin'],
  bodenMate: ['Mat de Boden', 'deux Fous croisés matent le Roi'],
  doubleBishopMate: ['Mat des deux Fous', 'les deux Fous se relaient pour mater'],
  dovetailMate: ['Mat en queue d’aronde', 'la Dame mate collée au Roi, protégée'],
  hookMate: ['Mat du crochet', 'Tour, Cavalier et pion forment un crochet autour du Roi'],
  promotion: ['Promotion', 'un pion arrive au bout et devient une Dame'],
  underPromotion: ['Sous-promotion', 'le pion devient une autre pièce que la Dame'],
  advancedPawn: ['Pion avancé', 'un pion proche de la promotion décide de la partie'],
  defensiveMove: ['Coup de défense', 'il faut d’abord parer la menace'],
  enPassant: ['Prise en passant', 'la règle de la prise en passant fait la différence'],
  rookEndgame: ['Finale de Tours', 'technique de finale de Tours'],
  pawnEndgame: ['Finale de pions', 'chaque temps compte, le Roi est actif'],
  queenEndgame: ['Finale de Dames', 'technique de finale de Dames'],
  bishopEndgame: ['Finale de Fous', 'technique de finale de Fous'],
  knightEndgame: ['Finale de Cavaliers', 'technique de finale de Cavaliers'],
  queenRookEndgame: ['Finale Dame et Tour', 'Dame et Tour coordonnées'],
};
const PRIORITY = Object.keys(THEMES_FR);

/** Thème principal (le plus parlant) parmi les thèmes Lichess. */
export function mainTheme(themes, categorie) {
  const t = PRIORITY.find((k) => themes.includes(k));
  if (t) return THEMES_FR[t][0];
  if (categorie === 'mat') return 'Mat forcé';
  if (categorie === 'finale') return 'Technique de finale';
  return 'Combinaison';
}

export function explanation({ themes, categorie, coups, fin, gain }) {
  const parts = [];
  if (categorie === 'mat') parts.push(`Mat forcé en ${coups} coup${coups > 1 ? 's' : ''} : chaque coup laisse moins de choix à l’adversaire.`);
  const t = PRIORITY.filter((k) => themes.includes(k)).slice(0, 2);
  for (const k of t) parts.push(`${THEMES_FR[k][0]} : ${THEMES_FR[k][1]}.`);
  if (fin === 'gain') parts.push(`À la fin, tu as gagné ${gain >= 9 ? 'beaucoup de' : 'du'} matériel (${gain >= 0 ? '+' : ''}${gain}).`);
  if (!t.length && categorie !== 'mat') parts.push('Des coups forcés (échecs, prises, menaces) qui ne laissent pas de bonne défense.');
  return parts.join(' ');
}
