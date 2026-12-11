// Prépare des positions de départ (« graines ») pour le générateur Stockfish :
// des positions de vraies parties Lichess, prises APRÈS la fin d'un problème de finale
// ou de milieu de jeu gagnant, quand il faut encore convertir l'avantage.
// On joue la solution Lichess, puis la meilleure défense : c'est de nouveau à moi.
//
//   node scripts/problemes/graines.mjs <sortie.jsonl> --n 200 [--skip K]

import { createReadStream, appendFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from '../../js/vendor/chess.js';
import { Engine } from './uci.mjs';
import { uciToMove } from './commun.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = process.argv[2];
const n = Number(process.argv[process.argv.indexOf('--n') + 1]) || 200;
const skip = process.argv.includes('--skip') ? Number(process.argv[process.argv.indexOf('--skip') + 1]) : 0;
const engine = new Engine({ threads: 6 });
const rl = createInterface({ input: createReadStream(join(root, 'outils', 'candidats-lichess.jsonl')) });
let k = 0;
let made = 0;
for await (const line of rl) {
  if (made >= n) break;
  const p = JSON.parse(line);
  // Un problème sur 25 environ, pour varier ; seulement les gains nets (« crushing ») ou les mats longs ratés.
  if (!p.themes.includes('crushing')) continue;
  if (k++ % 25 !== 0 || k < skip) continue;
  const g = new Chess(p.fen);
  try {
    for (let i = 0; i < p.coups; i++) {
      g.move(uciToMove(p.solution[i]));
      if (i < p.coups - 1) g.move(uciToMove(p.reponses[i]));
    }
  } catch {
    continue;
  }
  if (g.isGameOver()) continue;
  const [def] = await engine.analyse(g.fen(), { depth: 16, multipv: 1 });
  g.move(uciToMove(def.move));
  if (g.isGameOver()) continue;
  made++;
  appendFileSync(out, JSON.stringify({ id: p.id.slice(1) + 'g', fen: g.fen(), tags: p.tags, couleur: g.turn() === 'w' ? 'blancs' : 'noirs', themes: [] }) + '\n');
}
engine.quit();
console.log(`${made} graines écrites dans ${out}`);
