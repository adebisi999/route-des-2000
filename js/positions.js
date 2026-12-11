// Positions d'entraînement tirées des lignes d'une ouverture (sans affichage, testé par node --test).
//
// Une « position » = un moment où c'est à moi de jouer dans le répertoire, avec le coup attendu.
// Deux lignes qui passent par la même position donnent UNE seule position (le répertoire est
// cohérent : même position, même coup — vérifié à la fabrication des ouvertures).
//
// Types :
//   « quel »     — l'adversaire a joué son coup principal (ou c'est le début) : quel coup ?
//   « repondre » — l'adversaire dévie du coup le plus courant : que répondre ?

import { Chess } from './vendor/chess.js';

/** Clé d'une position : placement, trait, roques, prise en passant (sans les compteurs de coups). */
export const fenKey = (fen) => fen.split(' ').slice(0, 4).join(' ');

/**
 * @param {object} opening  données d'une ouverture
 * @param {object} freqs    { cléDePosition: { SAN: part (0 à 1) } } venant de l'explorateur Lichess (facultatif)
 * @returns {Array} positions
 */
export function buildPositions(opening, freqs = {}) {
  const my = opening.couleur === 'noirs' ? 'b' : 'w';
  // Identifiant = position + coup : la même position avec le même coup, dans deux ouvertures, est UNE seule fiche.
  const idOf = (key, san) => `${key}|${san}`;

  // 1) Combien de lignes passent par chaque coup de l'adversaire (pour savoir le plus courant).
  const oppCount = new Map(); // cléParent → Map(SAN → nombre de lignes)
  const lines = opening.chapitres.flatMap((ch) => ch.lignes);
  for (const line of lines) {
    const g = new Chess();
    for (const c of line.coups) {
      if (g.turn() !== my) {
        const key = fenKey(g.fen());
        const m = oppCount.get(key) ?? new Map();
        m.set(c.san, (m.get(c.san) ?? 0) + 1);
        oppCount.set(key, m);
      }
      g.move(c.san);
    }
  }
  const shareOf = (parentKey, san) => {
    const f = freqs[parentKey];
    if (f && f[san] !== undefined) return { share: f[san], main: f[san] >= Math.max(...Object.values(f)) };
    const m = oppCount.get(parentKey);
    const total = [...m.values()].reduce((a, b) => a + b, 0);
    return { share: m.get(san) / total, main: m.get(san) >= Math.max(...m.values()) };
  };

  // 2) Une position par coup à moi.
  const cards = new Map();
  for (const line of lines) {
    const g = new Chess();
    const steps = []; // { key, san, moi }
    for (const c of line.coups) {
      steps.push({ key: fenKey(g.fen()), san: c.san, moi: g.turn() === my });
      g.move(c.san);
    }
    const g2 = new Chess();
    let prev = null;
    line.coups.forEach((c, i) => {
      const step = steps[i];
      const fenBefore = g2.fen();
      if (step.moi) {
        const id = idOf(step.key, step.san);
        const known = cards.get(id);
        if (known) known.lignes.push(line.id);
        else {
          const info = prev ? shareOf(prev.parentKey, prev.san) : { share: 1, main: true };
          cards.set(id, {
            id,
            ouverture: opening.id,
            ouvertures: [opening.id],
            fen: fenBefore,
            couleur: my,
            san: c.san,
            explication: c.explication,
            ply: i,
            type: info.main ? 'quel' : 'repondre',
            frequence: Math.round(info.share * 1000) / 1000,
            lignes: [line.id],
            dernierCoup: prev?.uci ?? null,
            ensuite: line.ensuite,
            suite: steps.slice(i + 1).map((s) => ({ san: s.san, moi: s.moi, id: s.moi ? idOf(s.key, s.san) : null })),
          });
        }
      }
      const mv = g2.move(c.san);
      if (!step.moi) prev = { parentKey: step.key, san: c.san, uci: mv.from + mv.to + (mv.promotion ?? '') };
    });
  }
  return [...cards.values()];
}

// ----- Navigateur : chargement des positions d'une ou plusieurs ouvertures -----

let freqsCache;
async function loadFreqs() {
  freqsCache ??= fetch('data/frequences.json')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}));
  return freqsCache;
}

/** Positions de toutes les ouvertures demandées (ids), prêtes à servir. */
export async function loadCards(ids) {
  const { loadOpening } = await import('./openings.js');
  const freqs = await loadFreqs();
  const out = [];
  for (const id of ids) {
    const o = await loadOpening(id);
    if (o) out.push(...buildPositions(o, freqs));
  }
  // Même position + même coup dans plusieurs ouvertures : une seule fiche.
  const byId = new Map();
  for (const c of out) {
    const known = byId.get(c.id);
    if (!known) byId.set(c.id, c);
    else if (!known.ouvertures.includes(c.ouverture)) known.ouvertures.push(c.ouverture);
  }
  return [...byId.values()];
}

/** Lignes apprises (mode Apprendre), sous la forme « ouverture:ligne ». */
export function seenLinesOf(state) {
  const out = new Set();
  for (const [oid, o] of Object.entries(state.ouvertures ?? {})) for (const [lid, l] of Object.entries(o.lignes ?? {})) if (l.vue) out.add(`${oid}:${lid}`);
  return out;
}
