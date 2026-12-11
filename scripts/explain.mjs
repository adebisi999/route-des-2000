// Explications automatiques d'un coup, calculées par le moteur (chess.js) :
// ce que le coup attaque, protège, menace, s'il développe une pièce, prend le centre…
// Elles complètent les explications écrites à la main pour les coups clés :
// tout ce qui est dit ici est vrai dans la position, car c'est calculé.

import { Chess } from '../js/vendor/chess.js';
import { PIECE_NAMES, moveFr } from '../js/francais.js';

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const ART = { p: 'le pion', n: 'le Cavalier', b: 'le Fou', r: 'la Tour', q: 'la Dame', k: 'le Roi' };
const ART_CAP = { p: 'Le pion', n: 'Le Cavalier', b: 'Le Fou', r: 'La Tour', q: 'La Dame', k: 'Le Roi' };
// Petit pion qui enlève une case aux pièces adverses (« h3 contre Fou ou Cavalier en g4 »).
const LUFT = { h3: 'g4', a3: 'b4', h6: 'g5', a6: 'b5' };
const START_SQUARES = { w: ['b1', 'g1', 'c1', 'f1'], b: ['b8', 'g8', 'c8', 'f8'] };
const CENTER = ['d4', 'e4', 'd5', 'e5'];

const other = (c) => (c === 'w' ? 'b' : 'w');
const allSquares = () => 'abcdefgh'.split('').flatMap((f) => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => f + r));

/** Pièces adverses attaquées par la pièce posée en `sq` (position `g`). */
function targetsOf(g, sq, color) {
  const out = [];
  for (const s of allSquares()) {
    const p = g.get(s);
    if (p && p.color !== color && g.attackers(s, color).includes(sq)) out.push({ square: s, ...p });
  }
  return out;
}

/**
 * @param {string} fen   position AVANT le coup
 * @param {string} san   le coup
 * @param {boolean} mine true si c'est mon coup (sinon celui de l'adversaire)
 */
export function explainMove(fen, san, mine) {
  const before = new Chess(fen);
  const after = new Chess(fen);
  const m = after.move(san);
  const me = m.color;
  const facts = [];

  if (m.flags.includes('k') || m.flags.includes('q')) {
    facts.push('Le Roi se met à l’abri et la Tour rejoint le jeu.');
  }

  if (m.captured) {
    const recapture = after.attackers(m.to, other(me)).length > 0;
    const thing = ART[m.captured];
    if (recapture) facts.push(`Prend ${thing} en ${m.to} : c’est un échange, l’autre camp peut reprendre.`);
    else facts.push(`Prend ${thing} en ${m.to}, qui ne peut pas être repris.`);
  }

  if (m.san.endsWith('#')) facts.push('Échec et mat !');
  else if (m.san.endsWith('+')) facts.push('Échec : le Roi adverse doit réagir tout de suite.');

  if (['n', 'b'].includes(m.piece) && START_SQUARES[me].includes(m.from))
    facts.push('Développement : une pièce de plus entre dans la partie.');

  if (m.piece === 'p' && CENTER.includes(m.to) && !m.captured) facts.push('Le pion s’installe au centre et prend de l’espace.');
  else if (m.piece === 'p' && ['c4', 'c5', 'f4', 'f5'].includes(m.to) && !m.captured)
    facts.push('Ce pion conteste le centre depuis le côté.');

  // Nouvelles attaques de la pièce jouée
  const newTargets = targetsOf(after, m.to, me).filter((t) => t.type !== 'k' || !m.san.includes('+'));
  const old = m.piece === 'k' ? [] : targetsOf(before, m.from, me).map((t) => t.square);
  const fresh = newTargets.filter((t) => !old.includes(t.square));
  // On ne garde que ce qui compte : une pièce plus forte, ou une pièce sans défense.
  const serious = fresh
    .map((t) => ({ ...t, defended: after.attackers(t.square, other(me)).length > 0 }))
    .filter((t) => t.type !== 'k' && (VALUE[t.type] > VALUE[m.piece] || !t.defended) && !(t.type === 'p' && t.defended))
    .sort((a, b) => VALUE[b.type] - VALUE[a.type]);
  if (serious.length) {
    const t = serious[0];
    facts.push(
      t.defended
        ? `Attaque ${ART[t.type]} en ${t.square}, qui vaut plus que la pièce qui l’attaque.`
        : `Attaque ${ART[t.type]} en ${t.square}, qui n’est pas défendu${t.type === 'q' || t.type === 'r' ? 'e' : ''} : il faut réagir.`,
    );
  }

  // Le point faible f7 / f2
  const weak = me === 'w' ? 'f7' : 'f2';
  const weakPiece = after.get(weak);
  if (weakPiece?.type === 'p' && weakPiece.color !== me && after.attackers(weak, me).includes(m.to) && !before.attackers(weak, me).includes(m.from))
    facts.push(`Vise le pion ${weak}, le point faible près du Roi.`);

  // Protection d'une pièce qui était attaquée et sans défense
  for (const s of allSquares()) {
    const p = after.get(s);
    if (!p || p.color !== me || s === m.to || p.type === 'k') continue;
    const attacked = after.attackers(s, other(me)).length > 0;
    const wasDefended = before.attackers(s, me).length > 0;
    const nowDefended = after.attackers(s, me).length > 0;
    if (attacked && !wasDefended && nowDefended) {
      facts.push(`Protège ${ART[p.type]} en ${s}, qui était attaqué${p.type === 'q' || p.type === 'r' ? 'e' : ''}.`);
      break;
    }
  }

  // Le roque devient possible
  const canCastle = (g) => g.moves({ verbose: true, piece: 'k' }).some((x) => x.flags.includes('k'));
  if (!m.flags.includes('k') && !m.flags.includes('q') && m.piece !== 'k') {
    const turnFen = (g) => g.fen().replace(/ [wb] /, ` ${me} `);
    try {
      const was = canCastle(new Chess(turnFen(before)));
      const now = canCastle(new Chess(turnFen(after)));
      if (!was && now) facts.push('Le petit roque est maintenant possible.');
    } catch {
      /* position où l'on ne peut pas changer le trait (échec) : on n'en dit rien */
    }
  }

  // Tour sur une colonne sans pion à soi
  if (m.piece === 'r' && m.from[0] !== m.to[0]) {
    const file = m.to[0];
    const own = [1, 2, 3, 4, 5, 6, 7, 8].some((r) => {
      const p = after.get(file + r);
      return p?.type === 'p' && p.color === me;
    });
    if (!own) facts.push(`La Tour prend la colonne ${file}, où elle a le champ libre.`);
  }

  if (m.piece === 'p' && LUFT[m.to] && m.from[0] === m.to[0] && Math.abs(Number(m.to[1]) - Number(m.from[1])) === 1)
    facts.push(`Le pion ${m.to} enlève la case ${LUFT[m.to]} au Fou et au Cavalier adverses.`);

  // La pièce était menacée et s'en va
  if (!m.captured && m.piece !== 'p' && m.piece !== 'k') {
    const threats = before.attackers(m.from, other(me)).map((sq) => before.get(sq));
    const defended = before.attackers(m.from, me).length > 0;
    if (threats.some((p) => VALUE[p.type] < VALUE[m.piece]) || (threats.length && !defended)) {
      const e = m.piece === 'q' || m.piece === 'r' ? 'e' : '';
      facts.unshift(`${ART_CAP[m.piece]} était attaqué${e} : ${m.piece === 'q' || m.piece === 'r' ? 'elle' : 'il'} se met à l’abri en ${m.to}.`);
    }
  }

  if (!facts.length) {
    facts.push(
      m.piece === 'p'
        ? 'Ce pion prépare la suite : il donne de la place aux pièces ou contrôle des cases importantes.'
        : `${ART_CAP[m.piece]} va sur une case plus active pour la suite.`,
    );
  }

  return facts.slice(0, 3).join(' ').trim();
}

export { moveFr };
