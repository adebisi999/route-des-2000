// Rejoue TOUTES les lignes de TOUTES les ouvertures avec chess.js.
// Le moindre coup illégal, mal écrit ou sans explication fait échouer le test.

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { validateOpening } from '../js/openings.js';

const dir = new URL('../data/openings/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8')).ouvertures;
const files = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json');

test('la liste contient les 15 ouvertures, 8 Blancs et 7 Noirs', () => {
  assert.equal(index.length, 15);
  assert.equal(new Set(index.map((o) => o.id)).size, 15, 'identifiants en double');
  assert.equal(index.filter((o) => o.couleur === 'blancs').length, 8);
  assert.equal(index.filter((o) => o.couleur === 'noirs').length, 7);
  for (const o of index) {
    assert.ok(o.nom && o.description && o.vague, `${o.id} : nom, description ou vague manquant`);
    assert.ok(['pret', 'a-venir'].includes(o.statut), `${o.id} : statut inconnu`);
  }
});

test('chaque ouverture « prête » a son fichier, et chaque fichier est dans la liste', () => {
  for (const o of index.filter((o) => o.statut === 'pret'))
    assert.ok(existsSync(new URL(`${o.id}.json`, dir)), `fichier manquant : data/openings/${o.id}.json`);
  for (const f of files) assert.ok(index.some((o) => `${o.id}.json` === f), `${f} n’est pas dans index.json`);
});

for (const f of files) {
  test(`ouverture ${f} : toutes les lignes sont justes`, () => {
    const data = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    const entry = index.find((o) => `${o.id}.json` === f);
    assert.equal(data.id, entry.id, 'id différent de index.json');
    assert.equal(data.couleur, entry.couleur, 'couleur différente de index.json');
    const errors = validateOpening(data);
    assert.deepEqual(errors, [], '\n' + errors.join('\n'));
  });
}

test('le vérificateur repère vraiment les erreurs', () => {
  const coups = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Nbxd2', 'd5', 'exd5', 'Nxd5', 'Qb3', 'Nce7'].map(
    (san) => ({ san, explication: 'Une explication assez longue pour le test.' }),
  );
  const line = (id, c) => ({ id, nom: id, coups: c, ensuite: { placement: 'x', plan: 'x', piege: 'x' } });
  const lines = (c) => Array.from({ length: 8 }, (_, i) => line(`l${i}`, i ? [...c.slice(0, -1), { ...c[c.length - 1], san: ['Nce7', 'Nb6', 'Nf4', 'Be6', 'O-O', 'Qe7+', 'Na5', 'Nde7'][i] }] : c));
  const ok = { id: 't', nom: 't', couleur: 'blancs', description: 'd', chapitres: [{ id: 'c', nom: 'c', lignes: lines(coups) }] };
  assert.deepEqual(validateOpening(ok), []);

  const bad = structuredClone(ok);
  bad.chapitres[0].lignes[0].coups[4].san = 'Bb5+'; // n'est pas un échec : SAN faux
  assert.match(validateOpening(bad).join('\n'), /coup 5 écrit « Bb5\+ », le moteur écrit « Bb5 »/);

  const illegal = structuredClone(ok);
  illegal.chapitres[0].lignes[2].coups[2].san = 'Nf6'; // les Blancs n'ont pas de Cavalier qui va en f6
  assert.match(validateOpening(illegal).join('\n'), /coup 3 « Nf6 » illégal ou mal écrit/);

  const incoherent = structuredClone(ok);
  incoherent.chapitres[0].lignes[3].coups.splice(18, 2, { san: 'Bd3', explication: 'Une explication assez longue.' }, { san: 'O-O', explication: 'Une explication assez longue.' });
  assert.match(validateOpening(incoherent).join('\n'), /dans la même position, la ligne l0 joue « Qb3 »/);

  const noExpl = structuredClone(ok);
  noExpl.chapitres[0].lignes[1].coups[2].explication = '';
  assert.match(validateOpening(noExpl).join('\n'), /sans vraie explication/);

  const black = structuredClone(ok);
  black.couleur = 'noirs';
  black.chapitres[0].lignes[0].coups[1].san = 'c5';
  assert.match(validateOpening(black).join('\n'), /contre 1\.e4 on joue 1…e5/);
});
