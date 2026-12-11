// Remplit data/frequences.json : pour chaque position où l'ADVERSAIRE choisit son coup dans mes
// lignes, la part (0 à 1) de chacun de ses coups du répertoire, d'après l'explorateur Lichess
// (base « masters »). Utilisé pour proposer d'abord les réponses les plus courantes.
//
//   node scripts/frequences.mjs [cache.json]     (internet nécessaire ; reprend là où il s'est arrêté)

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fenKey } from '../js/positions.js';
import { Chess } from '../js/vendor/chess.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cachePath = process.argv[2] ?? join(root, '..', 'explorer-cache.json');
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Positions de décision de l'adversaire et ses coups du répertoire.
const decisions = new Map(); // clé → { fen, sans:Set }
for (const f of readdirSync(join(root, 'data', 'openings')).filter((x) => x !== 'index.json')) {
  const o = JSON.parse(readFileSync(join(root, 'data', 'openings', f), 'utf8'));
  const my = o.couleur === 'noirs' ? 'b' : 'w';
  for (const ch of o.chapitres)
    for (const l of ch.lignes) {
      const g = new Chess();
      for (const c of l.coups) {
        if (g.turn() !== my) {
          const k = fenKey(g.fen());
          const d = decisions.get(k) ?? { fen: g.fen(), sans: new Set() };
          d.sans.add(c.san);
          decisions.set(k, d);
        }
        g.move(c.san);
      }
    }
}

let fetched = 0;
for (const [k, d] of decisions) {
  if (cache[k]) continue;
  for (;;) {
    const r = await fetch(`https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(d.fen)}&moves=20&topGames=0`);
    if (r.status === 429) {
      console.error('  (limite atteinte, pause 60 s)');
      await sleep(61000);
      continue;
    }
    if (!r.ok) throw new Error(`explorateur : HTTP ${r.status}`);
    const j = await r.json();
    cache[k] = j.moves.map((m) => ({ san: m.san, n: m.white + m.draws + m.black }));
    break;
  }
  if (++fetched % 25 === 0) {
    writeFileSync(cachePath, JSON.stringify(cache));
    console.error(`  ${fetched} positions demandées, ${decisions.size - fetched} restantes au plus`);
  }
  await sleep(400);
}
writeFileSync(cachePath, JSON.stringify(cache));

// Part de chaque coup du répertoire parmi tous les coups joués par les maîtres.
const out = {};
let sansDonnees = 0;
for (const [k, d] of decisions) {
  const moves = cache[k] ?? [];
  const total = moves.reduce((a, m) => a + m.n, 0);
  if (!total) {
    sansDonnees++;
    continue;
  }
  const entry = {};
  for (const san of d.sans) entry[san] = Math.round(((moves.find((m) => m.san === san)?.n ?? 0) / total) * 1000) / 1000;
  out[k] = entry;
}
writeFileSync(join(root, 'data', 'frequences.json'), JSON.stringify(out));
console.log(`${Object.keys(out).length} positions avec fréquences, ${sansDonnees} sans données (alors : part des lignes).`);
