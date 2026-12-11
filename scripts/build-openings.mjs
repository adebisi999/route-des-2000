// Fabrique data/openings/<id>.json à partir des sources scripts/sources/<id>.mjs.
//
//   node scripts/build-openings.mjs          → toutes les ouvertures
//   node scripts/build-openings.mjs evans    → une seule
//
// Une source décrit les lignes de façon compacte :
//   export default {
//     id, nom, couleur, description,
//     notes: { 'e4 e5 Nf3': 'explication écrite à la main…' },   // clé = coups depuis le début
//     chapitres: [{
//       id, nom, description,
//       base: 'e4 e5 Nf3 Nc6 Bc4',                 // début commun aux lignes du chapitre
//       ensuite: { placement, plan, piege },        // « Que faire ensuite » par défaut
//       lignes: [{ nom, coups: 'Bc5 c3 …', ensuite?: {…}, aVerifier?: '…' }],
//     }],
//   };
//
// Chaque coup est rejoué par chess.js : un coup impossible arrête tout.
// Le SAN écrit dans le JSON est celui du moteur (les « + » et « # » sont donc toujours justes).
// L'explication d'un coup est la note écrite à la main s'il y en a une pour ce début exact,
// sinon une explication calculée par le moteur (scripts/explain.mjs).

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { Chess } from '../js/vendor/chess.js';
import { validateOpening } from '../js/openings.js';
import { explainMove } from './explain.mjs';
import { COMMON_NOTES } from './sources/_common.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'scripts', 'sources');
const outDir = join(root, 'data', 'openings');

export const key = (sans) => sans.map((s) => s.replace(/[+#!?]/g, '')).join(' ');
const split = (s) => (s ?? '').trim().split(/\s+/).filter(Boolean);

export function buildOpening(src) {
  const notes = { ...COMMON_NOTES, ...(src.notes ?? {}) };
  const used = new Set();
  const myColor = src.couleur === 'blancs' ? 'w' : 'b';
  const out = {
    id: src.id,
    nom: src.nom,
    couleur: src.couleur,
    description: src.description,
    chapitres: [],
  };
  // Cohérence du répertoire : dans une même position, je joue toujours le même coup.
  const myChoice = new Map();
  const problems = [];

  for (const ch of src.chapitres) {
    const chOut = { id: ch.id, nom: ch.nom, description: ch.description ?? '', lignes: [] };
    ch.lignes.forEach((l, i) => {
      const sans = [...split(ch.base), ...split(l.coups)];
      const g = new Chess();
      const coups = [];
      for (const san of sans) {
        const fen = g.fen();
        const mine = g.turn() === myColor;
        let m;
        try {
          m = g.move(san);
        } catch {
          throw new Error(`${src.id} › ${ch.id} › « ${l.nom} » : coup ${coups.length + 1} « ${san} » impossible.\nDébut joué : ${coups.map((c) => c.san).join(' ')}\nPosition : ${fen}`);
        }
        if (mine) {
          const posKey = fen.split(' ').slice(0, 4).join(' ');
          const prev = myChoice.get(posKey);
          if (prev && prev.san !== m.san)
            problems.push(`${src.id} : dans la même position je joue « ${prev.san} » (${prev.where}) et « ${m.san} » (${ch.id} › ${l.nom})`);
          else if (!prev) myChoice.set(posKey, { san: m.san, where: `${ch.id} › ${l.nom}` });
        }
        const k = key([...coups.map((c) => c.san), m.san]);
        let explication = notes[k];
        if (explication) used.add(k);
        else explication = explainMove(fen, m.san, mine);
        coups.push({ san: m.san, explication });
      }
      const line = {
        id: `${ch.id}-${i + 1}`,
        nom: l.nom,
        coups,
        ensuite: { ...ch.ensuite, ...(l.ensuite ?? {}) },
      };
      if (l.aVerifier) line.aVerifier = l.aVerifier;
      chOut.lignes.push(line);
    });
    out.chapitres.push(chOut);
  }

  const unused = Object.keys(src.notes ?? {}).filter((k) => !used.has(k));
  if (unused.length) problems.push(`${src.id} : notes jamais utilisées (début mal écrit ?) : ${unused.join(' | ')}`);
  problems.push(...validateOpening(out));
  return { opening: out, problems };
}

export async function loadSources(only) {
  const files = readdirSync(srcDir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_'));
  const list = [];
  for (const f of files) {
    const id = f.replace(/\.mjs$/, '');
    if (only && id !== only) continue;
    list.push((await import(pathToFileURL(join(srcDir, f)).href)).default);
  }
  return list;
}

async function main() {
  const only = process.argv[2];
  const sources = await loadSources(only);
  if (!sources.length) throw new Error('Aucune source trouvée.');
  const indexPath = join(outDir, 'index.json');
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  let failed = false;
  for (const src of sources) {
    const { opening, problems } = buildOpening(src);
    if (problems.length) {
      failed = true;
      console.error(`✗ ${src.id}\n  - ${problems.join('\n  - ')}`);
      continue;
    }
    writeFileSync(join(outDir, `${src.id}.json`), JSON.stringify(opening, null, 1) + '\n');
    const entry = index.ouvertures.find((e) => e.id === src.id);
    if (entry) entry.statut = 'pret';
    const n = opening.chapitres.reduce((s, c) => s + c.lignes.length, 0);
    const flagged = opening.chapitres.flatMap((c) => c.lignes).filter((l) => l.aVerifier).length;
    console.log(`✓ ${src.id} : ${opening.chapitres.length} chapitres, ${n} lignes${flagged ? `, ${flagged} à vérifier` : ''}`);
  }
  writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
  if (failed) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
