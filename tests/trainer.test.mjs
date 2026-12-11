import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Drill, INTERVALS, RETRY_DELAY, dueLines, lineRecord, markLearned, nextNewLine, scheduleLine } from '../js/trainer.js';
import { defaultState } from '../js/storage.js';

const DAY = 86400000;
const L = (id, sans) => ({ id, nom: id, coups: sans.split(' ').map((san) => ({ san, explication: 'explication assez longue' })) });
const opening = {
  id: 'x',
  couleur: 'blancs',
  chapitres: [
    { id: 'a', lignes: [L('a-1', 'e4 e5 Nf3 Nc6 Bc4'), L('a-2', 'e4 e5 Nf3 Nf6 Nxe5')] },
    { id: 'b', lignes: [L('b-1', 'e4 c5 Nf3 d6 d4')] },
  ],
};

test('répétition espacée : apprendre, réussir, rater', () => {
  const now = 1_000_000;
  const rec = markLearned(lineRecord(defaultState(), 'x', 'a-1'), now);
  assert.equal(rec.boite, 1);
  assert.equal(rec.due, now + DAY);
  scheduleLine(rec, true, now);
  assert.equal(rec.boite, 2);
  assert.equal(rec.due, now + INTERVALS[2] * DAY);
  scheduleLine(rec, false, now);
  assert.equal(rec.boite, 1);
  assert.equal(rec.due, now + RETRY_DELAY, 'une ligne ratée revient vite');
  assert.deepEqual([rec.essais, rec.reussis], [2, 1]);
  for (let k = 0; k < 20; k++) scheduleLine(rec, true, now);
  assert.equal(rec.boite, INTERVALS.length - 1, 'la boîte a un maximum');
});

test('lignes dues et prochaine ligne à apprendre', () => {
  const s = defaultState();
  assert.equal(nextNewLine(opening, s).id, 'a-1');
  markLearned(lineRecord(s, 'x', 'a-1'), 0);
  markLearned(lineRecord(s, 'x', 'b-1'), DAY);
  assert.equal(nextNewLine(opening, s).id, 'a-2');
  assert.deepEqual(dueLines(opening, s, DAY + 1).map((l) => l.id), ['a-1']);
  assert.deepEqual(dueLines(opening, s, 3 * DAY).map((l) => l.id), ['a-1', 'b-1']);
});

test('Drill : l’adversaire varie ses réponses, mon coup est vérifié', () => {
  const lines = opening.chapitres.flatMap((c) => c.lignes);
  const replies = new Set();
  for (let seed = 0; seed < 30; seed++) {
    let r = seed / 30;
    const d = new Drill(lines, 'w', () => (r = (r + 0.37) % 1));
    assert.ok(d.isMyTurn());
    assert.equal(d.tryMine('d4'), false);
    assert.equal(d.errors, 1);
    assert.equal(d.tryMine('e4'), true);
    const rep = d.opponentMove();
    replies.add(rep.san);
    while (!d.done()) {
      if (d.isMyTurn()) assert.ok(d.tryMine(d.expected().san));
      else d.opponentMove();
    }
    assert.equal(d.played.join(' '), d.current.coups.map((c) => c.san).join(' '));
  }
  assert.deepEqual([...replies].sort(), ['c5', 'e5'], 'les deux réponses adverses apparaissent');
});

test('Drill avec les Noirs : l’adversaire commence', () => {
  const d = new Drill([L('n', 'e4 e5 Nf3 Nc6')], 'b', () => 0);
  assert.equal(d.isMyTurn(), false);
  assert.equal(d.opponentMove().san, 'e4');
  assert.ok(d.isMyTurn());
  assert.equal(d.playExpected().san, 'e5');
});
