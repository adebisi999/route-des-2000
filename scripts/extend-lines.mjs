// Outil de préparation (besoin d'internet) : prolonge les lignes trop courtes d'une source
// avec les coups les plus joués par les maîtres (explorateur Lichess, base « masters »),
// puis réécrit la source. Il signale aussi mes coups jamais joués par les maîtres.
//
//   node scripts/extend-lines.mjs italienne [cache.json]
//
// Dans une position déjà rencontrée, mon coup reste celui choisi avant (répertoire cohérent).

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { Chess } from '../js/vendor/chess.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const id = process.argv[2];
const cachePath = process.argv[3] ?? join(root, '..', 'explorer-cache.json');
const srcPath = join(root, 'scripts', 'sources', `${id}.mjs`);
const src = (await import(pathToFileURL(srcPath).href + '?t=' + Date.now())).default;
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const myColor = src.couleur === 'blancs' ? 'w' : 'b';
const TARGET = myColor === 'w' ? 21 : 22;
const split = (s) => (s ?? '').trim().split(/\s+/).filter(Boolean);
const posKey = (fen) => fen.split(' ').slice(0, 4).join(' ');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function explore(fen) {
  const k = posKey(fen);
  if (cache[k]) return cache[k];
  for (;;) {
    const r = await fetch(`https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(fen)}&moves=12&topGames=0`);
    if (r.status === 429) {
      console.error('  (limite atteinte, pause 60 s)');
      await sleep(61000);
      continue;
    }
    if (!r.ok) throw new Error(`explorateur : HTTP ${r.status}`);
    const d = await r.json();
    cache[k] = d.moves.map((m) => ({ san: m.san, n: m.white + m.draws + m.black }));
    writeFileSync(cachePath, JSON.stringify(cache));
    await sleep(400);
    return cache[k];
  }
}

// 1) Mes choix déjà écrits à la main.
const myChoice = new Map();
for (const ch of src.chapitres)
  for (const l of ch.lignes) {
    const g = new Chess();
    for (const san of [...split(ch.base), ...split(l.coups)]) {
      if (g.turn() === myColor && !myChoice.has(posKey(g.fen()))) myChoice.set(posKey(g.fen()), san);
      g.move(san);
    }
  }

let text = readFileSync(srcPath, 'utf8');
let cursor = 0;
const report = [];
for (const ch of src.chapitres)
  for (const l of ch.lignes) {
    const sans = [...split(ch.base), ...split(l.coups)];
    const g = new Chess();
    // Vérifie mes coups écrits à la main.
    for (const san of sans) {
      if (g.turn() === myColor) {
        const stats = await explore(g.fen());
        const total = stats.reduce((s, m) => s + m.n, 0);
        const mine = stats.find((m) => m.san.replace(/[+#]/g, '') === san.replace(/[+#]/g, ''));
        if (total >= 20 && !mine) report.push(`${ch.id} › ${l.nom} : « ${san} » jamais joué par les maîtres ici (${total} parties)`);
      }
      g.move(san);
    }
    // Prolonge si besoin.
    const added = [];
    while (sans.length + added.length < TARGET && !g.isGameOver()) {
      const k = posKey(g.fen());
      let san = g.turn() === myColor ? myChoice.get(k) : undefined;
      if (!san) {
        const stats = await explore(g.fen());
        if (!stats.length || stats[0].n < 3) break;
        san = stats[0].san;
        if (g.turn() === myColor) myChoice.set(k, san);
      }
      g.move(san);
      added.push(san);
    }
    if (sans.length + added.length < 19) report.push(`${ch.id} › ${l.nom} : seulement ${sans.length + added.length} demi-coups, à compléter à la main`);
    if (added.length) {
      const old = `coups: '${l.coups}'`;
      const at = text.indexOf(old, cursor);
      if (at < 0) throw new Error(`introuvable dans la source : ${old}`);
      const neu = `coups: '${[...split(l.coups), ...added].join(' ')}'`;
      text = text.slice(0, at) + neu + text.slice(at + old.length);
      cursor = at + neu.length;
    } else {
      const at = text.indexOf(`coups: '${l.coups}'`, cursor);
      if (at >= 0) cursor = at;
    }
  }
writeFileSync(srcPath, text);
console.log(`${id} : source réécrite.`);
for (const r of report) console.log('  ! ' + r);
