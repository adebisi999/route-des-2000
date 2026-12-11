// Filière B : fabrique des problèmes longs avec Stockfish à partir de positions de vraies
// parties (positions de la base Lichess) et de finales.
//
// Une position est gardée seulement si :
//  - Stockfish trouve un mat forcé en N coups, ou un gain de matériel forcé en N coups ;
//  - à CHACUN de mes coups, le meilleur coup est nettement meilleur que le deuxième
//    (au moins 150 centipions d'écart, ou le deuxième coup ne mate pas) : une seule solution ;
//  - la solution suit la meilleure défense adverse et fait bien N coups de mon côté ;
//  - pas de répétition, de pat, de nulle, ni de gain qui dépend de la règle des 50 coups.
//
//   node scripts/problemes/generer-stockfish.mjs <positions.jsonl> <sortie.jsonl> [--max N] [--depth D]

import { createReadStream, appendFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Chess } from '../../js/vendor/chess.js';
import { Engine, scoreOf } from './uci.mjs';
import { materialBalance, uciToMove } from './commun.mjs';

const GAP = 150;

const posKey = (fen) => fen.split(' ').slice(0, 4).join(' ');
const isEndgame = (g) => {
  let pieces = 0;
  for (const row of g.board()) for (const p of row) if (p && !['k', 'p'].includes(p.type)) pieces++;
  return pieces <= 6;
};

/** Le meilleur coup est-il le seul bon ? */
function unique(lines) {
  const [best, second] = lines;
  if (!second) return true; // un seul coup légal
  if (best.mate !== null && best.mate > 0) return !(second.mate !== null && second.mate > 0);
  return scoreOf(best) - scoreOf(second) >= GAP;
}

/**
 * Essaie de faire un problème à partir d'une position (c'est à moi de jouer).
 * Renvoie { probleme } ou { raison }.
 */
export async function tryPosition(engine, fen, { depth = 22, maxCoups = 10, minCoups = 4 } = {}) {
  const g = new Chess(fen);
  const me = g.turn();
  if (g.isGameOver()) return { raison: 'partie finie' };
  const first = await engine.analyse(fen, { depth, multipv: 3 });
  const best = first[0];
  const isMate = best.mate !== null && best.mate > 0;
  if (!isMate && scoreOf(best) < 300) return { raison: 'pas de gain net' };
  if (isMate && (best.mate < minCoups || best.mate > maxCoups)) return { raison: `mat en ${best.mate} (hors des durées voulues)` };

  const start = materialBalance(g, me);
  const seen = new Set([posKey(g.fen())]);
  const solution = [];
  const reponses = [];
  let lines = first;
  for (let i = 0; i < maxCoups; i++) {
    if (!unique(lines)) return { raison: `coup ${i + 1} : plusieurs bonnes solutions` };
    const mv = g.move(uciToMove(lines[0].move));
    solution.push(lines[0].move);
    if (g.isCheckmate()) {
      if (!isMate) return { raison: 'mat inattendu' };
      if (solution.length !== best.mate) return { raison: 'longueur du mat différente du calcul' };
      return done('mat');
    }
    if (g.isGameOver()) return { raison: 'pat ou nulle' };
    if (g.fen().split(' ')[4] >= 90) return { raison: 'règle des 50 coups trop proche' };
    if (seen.has(posKey(g.fen()))) return { raison: 'répétition' };
    seen.add(posKey(g.fen()));
    // Gain de matériel confirmé ? (seulement pour les problèmes sans mat)
    if (!isMate && solution.length >= minCoups) {
      const gain = materialBalance(g, me) - start;
      if (gain >= 2 || (mv.promotion && gain >= 1)) {
        const check = await engine.analyse(g.fen(), { depth: depth - 4, multipv: 1 });
        if (scoreOf(check[0]) <= -250) return done('gain', gain);
      }
    }
    // Meilleure défense adverse
    const def = await engine.analyse(g.fen(), { depth, multipv: 1 });
    g.move(uciToMove(def[0].move));
    reponses.push(def[0].move);
    if (g.isGameOver()) return { raison: 'pat ou nulle après la défense' };
    if (seen.has(posKey(g.fen()))) return { raison: 'répétition' };
    seen.add(posKey(g.fen()));
    lines = await engine.analyse(g.fen(), { depth, multipv: 3 });
    if (isMate && !(lines[0].mate > 0 && lines[0].mate === best.mate - solution.length)) return { raison: 'le mat ne se raccourcit pas comme prévu' };
    if (!isMate && scoreOf(lines[0]) < 250) return { raison: 'l’avantage se perd' };
  }
  return { raison: `pas de gain en ${maxCoups} coups au plus` };

  function done(fin, gain = 0) {
    // On retire la dernière réponse si la solution finit par mon coup (toujours le cas ici).
    const coups = solution.length;
    return {
      probleme: {
        fen,
        solution,
        reponses: reponses.slice(0, coups - 1),
        coups,
        categorie: fin === 'mat' ? 'mat' : isEndgame(new Chess(fen)) ? 'finale' : 'combinaison',
        fin,
        gain,
      },
    };
  }
}

async function main() {
  const [input, output] = process.argv.slice(2);
  const max = Number(process.argv[process.argv.indexOf('--max') + 1]) || Infinity;
  const depth = Number(process.argv[process.argv.indexOf('--depth') + 1]) || 22;
  const engine = new Engine({ threads: 6, hash: 512 });
  const stats = { essais: 0, gardes: 0, rejets: {} };
  const rl = createInterface({ input: createReadStream(input) });
  for await (const line of rl) {
    if (stats.gardes >= max) break;
    const seed = JSON.parse(line);
    stats.essais++;
    await engine.newGame();
    const r = await tryPosition(engine, seed.fen, { depth });
    if (r.probleme) {
      stats.gardes++;
      appendFileSync(output, JSON.stringify({ ...seed, ...r.probleme, id: 'S' + seed.id, source: 'stockfish' }) + '\n');
      console.log(`✓ ${seed.id} : ${r.probleme.categorie} en ${r.probleme.coups}`);
    } else {
      const k = r.raison.replace(/\d+/g, 'N');
      stats.rejets[k] = (stats.rejets[k] ?? 0) + 1;
    }
  }
  engine.quit();
  console.log(JSON.stringify(stats, null, 2));
}

if (process.argv[1]?.endsWith('generer-stockfish.mjs')) main();
