// Rejoue la solution de CHAQUE problème de data/problemes/ avec chess.js :
// tous les coups doivent être légaux, et la fin doit être un mat ou un gain confirmé.

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { checkProblem } from '../scripts/problemes/commun.mjs';

const dir = new URL('../data/problemes/', import.meta.url);
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json') : [];

test('index.json correspond aux fichiers', { skip: !files.length }, () => {
  const index = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8'));
  assert.deepEqual(index.fichiers.map((f) => f.fichier).sort(), [...files].sort());
  let total = 0;
  for (const f of index.fichiers) {
    const list = JSON.parse(readFileSync(new URL(f.fichier, dir), 'utf8'));
    assert.equal(list.length, f.n, `${f.fichier} : nombre de problèmes`);
    total += f.n;
  }
  assert.equal(total, index.total);
});

test('chaque problème est juste, sans doublon', { skip: !files.length }, () => {
  const ids = new Set();
  const fens = new Set();
  const errors = [];
  for (const f of files)
    for (const p of JSON.parse(readFileSync(new URL(f, dir), 'utf8'))) {
      if (ids.has(p.id)) errors.push(`${p.id} : identifiant en double`);
      const key = p.fen.split(' ').slice(0, 4).join(' ');
      if (fens.has(key)) errors.push(`${p.id} : position en double`);
      ids.add(p.id);
      fens.add(key);
      const r = checkProblem(p);
      if (!r.ok) errors.push(`${f} › ${p.id} : ${r.raison}`);
      if (p.categorie === 'mat' && r.fin !== 'mat') errors.push(`${p.id} : catégorie mat sans mat`);
      if (!(p.elo >= 1000 && p.elo <= 3000 && p.elo % 100 === 0)) errors.push(`${p.id} : Elo ${p.elo}`);
      if (!p.explication || !p.theme) errors.push(`${p.id} : thème ou explication manquant`);
      if (`${p.categorie}-${p.elo}.json` !== f) errors.push(`${p.id} : rangé dans le mauvais fichier`);
    }
  assert.deepEqual(errors, [], errors.slice(0, 30).join('\n'));
});
