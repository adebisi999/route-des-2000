import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adaptiveRange, filesToLoad, pickProblem, updateLevel } from '../js/problemes.js';

test('durée adaptative selon le niveau', () => {
  assert.deepEqual(adaptiveRange(1000), [2, 3]);
  assert.deepEqual(adaptiveRange(1500), [4, 5]);
  assert.deepEqual(adaptiveRange(2000), [5, 7]);
  assert.deepEqual(adaptiveRange(2400), [7, 10]);
});

test('le niveau monte après une réussite, baisse après un échec', () => {
  assert.ok(updateLevel(1000, 1000, true) > 1000);
  assert.ok(updateLevel(1000, 1000, false) < 1000);
  assert.ok(updateLevel(1000, 1600, true) - 1000 > updateLevel(1000, 1000, true) - 1000, 'un problème difficile rapporte plus');
});

test('fichiers à charger et choix du problème', () => {
  const index = { fichiers: [
    { fichier: 'mat-1000.json', categorie: 'mat', elo: 1000, coups: { 2: 3 } },
    { fichier: 'finale-1800.json', categorie: 'finale', elo: 1800, coups: { 5: 2 } },
  ] };
  assert.deepEqual(filesToLoad(index, { niveau: 1000, range: [2, 3] }), ['mat-1000.json']);
  assert.deepEqual(filesToLoad(index, { niveau: 1000, range: [5, 5] }), ['finale-1800.json'], 'on élargit l’Elo si besoin');
  const list = [
    { id: 'a', coups: 2, elo: 1000, ouverture: null },
    { id: 'b', coups: 2, elo: 1100, ouverture: 'italienne' },
    { id: 'c', coups: 4, elo: 1000, ouverture: null },
  ];
  assert.equal(pickProblem(list, { niveau: 1000, range: [2, 3], mesOuvertures: true }).id, 'b');
  assert.equal(pickProblem(list, { niveau: 1000, range: [2, 3], vus: ['a'], rng: () => 0 }).id, 'b', 'pas un problème déjà vu');
  assert.equal(pickProblem(list, { niveau: 1000, range: [6, 7] }), null);
});
