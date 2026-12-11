// Étape 1 (une fois) : lit la base libre de Lichess (CC0) outils/lichess_db_puzzle.csv.zst
// et écrit les candidats utiles dans outils/candidats-lichess.jsonl.
//
// Rappel du format Lichess : la FEN est la position AVANT le premier coup de l'adversaire ;
// le premier coup de « Moves » est celui de l'adversaire, puis mon coup, sa réponse, etc.
// On enregistre donc la position APRÈS ce premier coup (c'est à moi de jouer).
//
//   node scripts/problemes/extraire-lichess.mjs

import { createReadStream, createWriteStream, writeFileSync } from 'node:fs';
import { createZstdDecompress } from 'node:zlib';
import { createInterface } from 'node:readline';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from '../../js/vendor/chess.js';
import { uciToMove } from './commun.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = join(root, 'outils', 'lichess_db_puzzle.csv.zst');
const out = createWriteStream(join(root, 'outils', 'candidats-lichess.jsonl'));

const stats = { lus: 0, gardes: 0, rejets: {} };
const reject = (r) => (stats.rejets[r] = (stats.rejets[r] ?? 0) + 1);
const tagCount = {};

const rl = createInterface({ input: createReadStream(src).pipe(createZstdDecompress()), crlfDelay: Infinity });
let header = true;
for await (const line of rl) {
  if (header) {
    header = false;
    continue;
  }
  stats.lus++;
  const [id, fen0, movesStr, rating, rd, popularity, nbPlays, themesStr, gameUrl, tagsStr] = line.split(',');
  const moves = movesStr.split(' ');
  const themes = themesStr.split(' ');
  const tags = tagsStr ? tagsStr.split(' ') : [];
  for (const t of tags) tagCount[t] = (tagCount[t] ?? 0) + 1;
  const mine = moves.length / 2; // 1 coup adverse + (2k - 1) coups
  if (!Number.isInteger(mine)) {
    reject('nombre de coups impair');
    continue;
  }
  if (mine < 2) {
    reject('1 seul coup');
    continue;
  }
  if (!themes.includes('middlegame') && !themes.includes('endgame')) {
    reject('ni milieu de jeu ni finale');
    continue;
  }
  if (Number(rating) < 950) {
    reject('Elo < 950');
    continue;
  }
  if (Number(rd) > 90 || Number(popularity) < 60 || Number(nbPlays) < 50) {
    reject('peu fiable (écart de classement, popularité ou nombre de parties)');
    continue;
  }
  if (mine < 4 && !tags.length) {
    reject('court (2-3 coups) et sans ouverture connue');
    continue;
  }
  // Position où c'est à moi de jouer
  const g = new Chess(fen0);
  let last;
  try {
    last = g.move(uciToMove(moves[0]));
  } catch {
    reject('premier coup illégal');
    continue;
  }
  stats.gardes++;
  out.write(
    JSON.stringify({
      id: 'L' + id,
      fen: g.fen(),
      dernierCoup: last.from + last.to,
      solution: moves.filter((_, i) => i % 2 === 1),
      reponses: moves.filter((_, i) => i > 0 && i % 2 === 0),
      coups: mine,
      rating: Number(rating),
      popularite: Number(popularity),
      themes,
      tags,
      couleur: g.turn() === 'w' ? 'blancs' : 'noirs',
    }) + '\n',
  );
  if (stats.lus % 500000 === 0) console.log(`${stats.lus} lus, ${stats.gardes} gardés…`);
}
out.end();
writeFileSync(join(root, 'outils', 'tags-ouvertures.json'), JSON.stringify(Object.entries(tagCount).sort((a, b) => b[1] - a[1]), null, 0));
console.log(JSON.stringify(stats, null, 2));
