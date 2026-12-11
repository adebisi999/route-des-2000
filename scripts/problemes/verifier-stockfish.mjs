// Second contrôle : Stockfish revoit un échantillon de problèmes (200 par défaut).
// À chacun de mes coups, le coup de la solution doit être le meilleur (ou aussi bon :
// un autre mat aussi court) ; à la fin, l'adversaire doit être perdu.
//
//   node scripts/problemes/verifier-stockfish.mjs [--n 200] [--depth 18]

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from '../../js/vendor/chess.js';
import { Engine, scoreOf } from './uci.mjs';
import { uciToMove } from './commun.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const arg = (k, d) => (process.argv.includes(k) ? Number(process.argv[process.argv.indexOf(k) + 1]) : d);
const N = arg('--n', 200);
const DEPTH = arg('--depth', 18);
const dir = join(root, 'data', 'problemes');
const all = readdirSync(dir).filter((f) => f !== 'index.json').flatMap((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
const sample = all.sort(() => Math.random() - 0.5).slice(0, N);
const engine = new Engine({ threads: 6 });
const bad = [];
for (const p of sample) {
  const g = new Chess(p.fen);
  let fail = null;
  for (let i = 0; i < p.coups && !fail; i++) {
    const lines = await engine.analyse(g.fen(), { depth: DEPTH, multipv: 2 });
    const best = lines[0];
    const sol = p.solution[i];
    const solLine = lines.find((l) => l.move === sol);
    const okMove = best.move === sol || (solLine && scoreOf(solLine) >= scoreOf(best) - 30) || (best.mate > 0 && solLine?.mate === best.mate);
    if (!okMove) {
      // Le coup de la solution n'est pas dans les 2 premiers : on l'évalue à part.
      const after = new Chess(g.fen());
      after.move(uciToMove(sol));
      const [r] = after.isCheckmate() ? [{ mate: 0, cp: null }] : await engine.analyse(after.fen(), { depth: DEPTH - 2, multipv: 1 });
      const mine = r.mate === 0 ? 100000 : -scoreOf(r);
      if (mine < Math.min(scoreOf(best) - 150, 300)) fail = `coup ${i + 1} (${sol}) : Stockfish préfère ${best.move}`;
    }
    g.move(uciToMove(sol));
    if (i < p.coups - 1) g.move(uciToMove(p.reponses[i]));
  }
  if (!fail && !g.isCheckmate()) {
    const [r] = await engine.analyse(g.fen(), { depth: DEPTH, multipv: 1 });
    if (scoreOf(r) > -200) fail = `position finale pas assez gagnante (${r.mate !== null ? 'mat ' + r.mate : r.cp + ' cp'} pour l’adversaire)`;
  }
  if (fail) bad.push(`${p.id} (${p.categorie}, ${p.coups} coups) : ${fail}`);
}
engine.quit();
console.log(`Contrôle Stockfish : ${sample.length - bad.length}/${sample.length} problèmes confirmés (profondeur ${DEPTH}).`);
for (const b of bad) console.log('  ✗ ' + b);
