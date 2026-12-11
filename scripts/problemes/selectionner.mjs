// Étape finale : choisit les problèmes (Lichess + Stockfish), les vérifie, et écrit
// data/problemes/<categorie>-<elo>.json + data/problemes/index.json, puis affiche le rapport.
//
//   node scripts/problemes/selectionner.mjs --total 50 [--generes outils/generes.jsonl]
//
// Répartition visée (proportions du total) :
//   durée 2-3 coups 25 %, 4 coups 30 %, 5 coups 20 %, 6-7 coups 17 %, 8-10 coups 8 %
//   dans chaque durée : mat 30 %, combinaison 40 %, finale 30 % (selon ce qui existe)
//   d'abord les problèmes tirés de MES ouvertures, puis les autres ; Elo bien étalé.

import { createReadStream, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkProblem, explanation, mainTheme, roundElo } from './commun.mjs';
import { openingOf } from './ouvertures.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const TOTAL = Number(arg('--total', 50));
const GENERES = arg('--generes', null);
const OUT = join(root, 'data', 'problemes');

const BANDS = [
  ['2-3', (k) => k <= 3, 0.25],
  ['4', (k) => k === 4, 0.3],
  ['5', (k) => k === 5, 0.2],
  ['6-7', (k) => k === 6 || k === 7, 0.17],
  ['8-10', (k) => k >= 8 && k <= 10, 0.08],
];
const CATS = [
  ['mat', 0.3],
  ['combinaison', 0.4],
  ['finale', 0.3],
];
const categoryOf = (p) => p.categorie ?? (p.themes.some((t) => t.startsWith('mate')) ? 'mat' : p.themes.includes('endgame') ? 'finale' : 'combinaison');

// 1) Lecture des candidats, rangés par case (durée, catégorie, mes ouvertures ?, Elo).
//    On garde au plus CAP candidats par case, tirés au hasard (échantillon « réservoir »).
const CAP = Math.max(40, Math.ceil(TOTAL / 10));
const boxes = new Map();
let seen = 0;
let seed = 42;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
function add(p) {
  const band = BANDS.find(([, f]) => f(p.coups));
  if (!band) return;
  p.categorie = categoryOf(p);
  p.ouverture = openingOf(p.tags ?? [], p.couleur);
  // Elo : celui de Lichess ; pour un problème Stockfish, estimation par la durée et le type.
  p.elo = roundElo(p.rating ?? 1200 + 150 * (p.coups - 2) + (p.categorie === 'finale' ? 100 : 0));
  const key = `${band[0]}|${p.categorie}|${p.ouverture ? 'o' : 'x'}|${Math.floor(p.elo / 500)}`;
  const box = boxes.get(key) ?? { n: 0, items: [] };
  box.n++;
  if (box.items.length < CAP) box.items.push(p);
  else {
    const j = Math.floor(rand() * box.n);
    if (j < CAP) box.items[j] = p;
  }
  boxes.set(key, box);
  seen++;
}
for (const file of [join(root, 'outils', 'candidats-lichess.jsonl'), GENERES].filter(Boolean)) {
  const rl = createInterface({ input: createReadStream(file) });
  for await (const line of rl) add({ source: file === GENERES ? 'stockfish' : 'lichess', ...JSON.parse(line) });
}

// 2) Choix selon les quotas.
const report = { rejets: {}, manques: [] };
const chosen = [];
const fens = new Set();
for (const [band, , bShare] of BANDS) {
  for (const [cat, cShare] of CATS) {
    const want = Math.max(1, Math.round(TOTAL * bShare * cShare));
    // Toutes les cases de cette durée et catégorie, mes ouvertures d'abord, Elo bas d'abord en alternance.
    const keys = [...boxes.keys()].filter((k) => k.startsWith(`${band}|${cat}|`));
    const mine = keys.filter((k) => k.includes('|o|')).sort();
    const other = keys.filter((k) => k.includes('|x|')).sort();
    let got = 0;
    for (const group of [mine, other]) {
      // Tirage tour à tour dans chaque tranche d'Elo pour bien étaler les niveaux.
      const queues = group.map((k) => [...boxes.get(k).items].sort(() => rand() - 0.5));
      while (got < want && queues.some((q) => q.length)) {
        for (const q of queues) {
          if (got >= want) break;
          const p = q.pop();
          if (!p) continue;
          const key = p.fen.split(' ').slice(0, 4).join(' ');
          if (fens.has(key)) {
            report.rejets['doublon'] = (report.rejets['doublon'] ?? 0) + 1;
            continue;
          }
          const c = checkProblem(p);
          if (!c.ok) {
            report.rejets[c.raison.replace(/\d+/g, 'N')] = (report.rejets[c.raison.replace(/\d+/g, 'N')] ?? 0) + 1;
            continue;
          }
          fens.add(key);
          chosen.push({ ...p, fin: c.fin, gain: c.gain ?? 0 });
          got++;
        }
      }
    }
    if (got < want) report.manques.push(`${cat} en ${band} coups : ${got}/${want}`);
  }
}

// 3) Écriture : un fichier par catégorie et par palier d'Elo.
if (existsSync(OUT)) for (const f of readdirSync(OUT)) rmSync(join(OUT, f));
mkdirSync(OUT, { recursive: true });
const files = new Map();
for (const p of chosen) {
  const record = {
    id: p.id,
    fen: p.fen,
    ...(p.dernierCoup ? { dernierCoup: p.dernierCoup } : {}),
    solution: p.solution,
    reponses: p.reponses,
    coups: p.coups,
    elo: p.elo,
    categorie: p.categorie,
    theme: mainTheme(p.themes ?? [], p.categorie),
    ouverture: p.ouverture,
    explication: explanation({ themes: p.themes ?? [], categorie: p.categorie, coups: p.coups, fin: p.fin, gain: p.gain }),
    source: p.source,
  };
  const name = `${p.categorie}-${p.elo}.json`;
  (files.get(name) ?? files.set(name, []).get(name)).push(record);
}
const index = { total: chosen.length, fichiers: [] };
for (const [name, list] of [...files.entries()].sort()) {
  writeFileSync(join(OUT, name), JSON.stringify(list) + '\n');
  const coups = {};
  for (const p of list) coups[p.coups] = (coups[p.coups] ?? 0) + 1;
  index.fichiers.push({ fichier: name, categorie: list[0].categorie, elo: list[0].elo, n: list.length, coups });
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify(index, null, 1) + '\n');

// 4) Rapport
const count = (f) => chosen.reduce((m, p) => ((m[f(p)] = (m[f(p)] ?? 0) + 1), m), {});
console.log(`Candidats lus : ${seen}. Problèmes gardés : ${chosen.length} / ${TOTAL} visés.`);
console.log('Par catégorie :', count((p) => p.categorie));
console.log('Par durée (mes coups) :', count((p) => p.coups));
console.log('Par palier d’Elo :', count((p) => p.elo));
console.log('Par source :', count((p) => p.source));
console.log('Tirés de mes ouvertures :', chosen.filter((p) => p.ouverture).length, count((p) => p.ouverture ?? '—'));
console.log('Rejetés (raison) :', report.rejets);
if (report.manques.length) console.log('Pas assez de candidats :', report.manques);
