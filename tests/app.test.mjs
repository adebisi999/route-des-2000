// Tests du français, du stockage et du service worker (fonctionnement hors ligne).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { moveFr, moveNumber, sanFr } from '../js/francais.js';
import { Chess } from '../js/vendor/chess.js';
import { computeVersion, siteFiles, swFiles } from '../scripts/sw-version.mjs';

const play = (fen, san) => {
  const g = fen ? new Chess(fen) : new Chess();
  return g.move(san);
};

test('les coups sont écrits en toutes lettres', () => {
  assert.equal(moveFr(play(null, 'Nf3')), 'Cavalier en f3');
  assert.equal(moveFr(play(null, 'e4')), 'Pion en e4');
  assert.equal(moveFr(play('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'exd5')), 'Pion prend en d5');
  assert.equal(moveFr(play('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', 'O-O')), 'Petit roque');
  assert.equal(moveFr(play('r3k3/8/8/8/8/8/8/4K3 b q - 0 1', 'O-O-O')), 'Grand roque');
  assert.equal(moveFr(play('rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 1 3', 'Bxf7+')), 'Fou prend en f7, échec');
  assert.equal(moveFr(play('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', 'Qxf7#')), 'Dame prend en f7, échec et mat');
  assert.equal(moveFr(play('8/4P3/8/8/8/k7/8/K7 w - - 0 1', 'e8=Q')), 'Pion en e8, devient Dame');
  assert.equal(moveFr(play('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'exd6')), 'Pion prend en d6 (prise en passant)');
});

test('notation française courte et numéros de coups', () => {
  assert.equal(sanFr('Nxe5+'), 'Cxe5+');
  assert.equal(sanFr('Qh5'), 'Dh5');
  assert.equal(sanFr('Kf1'), 'Rf1');
  assert.equal(sanFr('O-O'), 'O-O');
  assert.equal(moveNumber(0), '1.');
  assert.equal(moveNumber(1), '1…');
  assert.equal(moveNumber(4), '3.');
});

// ----- Hors ligne : sw.js doit précacher tous les fichiers du site -----

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const swText = readFileSync(join(ROOT, 'sw.js'), 'utf8');

test('sw.js liste tous les fichiers du site (et rien qui manque)', () => {
  const listed = new Set(swFiles(swText).filter((f) => f !== './'));
  for (const f of siteFiles()) assert.ok(listed.has(f), `à ajouter dans FILES de sw.js : ${f}`);
  for (const f of listed) assert.ok(siteFiles().includes(f), `fichier listé dans sw.js mais absent : ${f}`);
});

test('VERSION de sw.js est à jour (sinon : npm run version)', () => {
  const current = swText.match(/const VERSION = '([^']*)';/)[1];
  assert.equal(current, computeVersion(swText), 'des fichiers ont changé : lance « npm run version »');
});
