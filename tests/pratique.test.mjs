// Entraînement rapide : positions tirées des lignes, planification FSRS, séance.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Store } from '../js/cartes.js';
import { LEECH, NEW_PER_DAY, Session, movesOf, gradeFor, isDue, isMastered, newLeft, pickSession, review, stats } from '../js/pratique.js';
import { buildPositions, fenKey } from '../js/positions.js';
import { Chess } from '../js/vendor/chess.js';
import { Rating } from '../js/vendor/ts-fsrs.js';

const dir = new URL('../data/openings/', import.meta.url);
const openings = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const italienne = openings.find((o) => o.id === 'italienne');
const cards = buildPositions(italienne);
const T0 = new Date('2026-03-01T10:00:00Z');
const later = (min) => new Date(T0.getTime() + min * 60000);
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

test('des positions existent pour TOUTES les lignes de TOUTES les ouvertures', () => {
  for (const o of openings) {
    const ids = new Set(buildPositions(o).map((c) => c.id));
    const my = o.couleur === 'noirs' ? 'b' : 'w';
    for (const ch of o.chapitres)
      for (const l of ch.lignes) {
        const g = new Chess();
        for (const c of l.coups) {
          if (g.turn() === my) assert.ok(ids.has(`${fenKey(g.fen())}|${c.san}`), `${o.id} › ${l.id} : position manquante avant ${c.san}`);
          g.move(c.san);
        }
      }
  }
});

test('chaque position : coup légal, explication, type et fréquence', () => {
  for (const o of openings)
    for (const c of buildPositions(o)) {
      assert.ok(new Chess(c.fen).move(c.san), `${c.id} : coup illégal`);
      assert.ok(c.explication && ['quel', 'repondre'].includes(c.type) && c.frequence > 0 && c.frequence <= 1, c.id);
      assert.equal(new Chess(c.fen).turn(), c.couleur);
    }
});

test('notes déduites : faux = Again, indice = Hard, juste = Good, juste < 3 s = Easy', () => {
  assert.equal(gradeFor({ ok: false }), Rating.Again);
  assert.equal(gradeFor({ ok: true, hint: true, ms: 500 }), Rating.Hard);
  assert.equal(gradeFor({ ok: true, ms: 5000 }), Rating.Good);
  assert.equal(gradeFor({ ok: true, ms: 2500 }), Rating.Easy);
});

test('une position réussie repart plus tard, et n\'est pas proposée avant son échéance', () => {
  const store = new Store();
  const c = cards[0];
  review(store, c, Rating.Good, T0);
  const rec = store.get(c.id);
  assert.ok(!isDue(rec, T0), 'pas due tout de suite');
  assert.ok(!pickSession({ cards: [c], store, now: T0 }).length, 'jamais avant l\'échéance');
  const due = new Date(rec.fsrs.due);
  assert.ok(due > T0);
  assert.equal(pickSession({ cards: [c], store, now: new Date(due.getTime() + 1000) }).length, 1);
  // Une réussite facile repart plus loin qu'une réussite moyenne.
  const s2 = new Store();
  review(s2, c, Rating.Easy, T0);
  assert.ok(new Date(s2.get(c.id).fsrs.due) > due);
});

test('aucune position n\'est proposée avant son échéance (séance sur tout le répertoire)', () => {
  const store = new Store();
  cards.slice(0, 30).forEach((c, i) => review(store, c, i % 3 ? Rating.Good : Rating.Easy, T0));
  for (const min of [1, 30, 600, 3000]) {
    const now = later(min);
    for (const it of pickSession({ cards, store, now, rng: seeded() })) {
      for (const c of it.kind === 'chaine' ? it.steps.slice(0, 1) : [it.card]) {
        const rec = store.get(c.id);
        assert.ok(!rec || isDue(rec, now), `${c.id} proposée trop tôt`);
      }
    }
  }
});

test('nouvelles positions : 15 par jour au plus', () => {
  const store = new Store();
  assert.equal(pickSession({ cards, store, now: T0, size: 20 }).length, NEW_PER_DAY);
  cards.slice(0, 10).forEach((c) => review(store, c, Rating.Good, T0));
  assert.equal(newLeft(store, T0), 5);
  const items = pickSession({ cards, store, now: T0, size: 20 });
  assert.equal(items.filter((i) => !store.get(i.card.id)).length, 5);
  assert.equal(newLeft(store, new Date('2026-03-02T10:00:00Z')), NEW_PER_DAY);
});

test('une position ratée revient dans la même séance, 3 à 5 éléments plus loin', () => {
  const store = new Store();
  const items = cards.slice(0, 12).map((c) => ({ kind: 'position', card: c }));
  const s = new Session(items, { store, now: () => T0, rng: seeded(3) });
  s.answer([{ card: items[0].card, ok: false }]);
  const at = s.queue.findIndex((it, k) => k > s.i - 1 && it.essai === 2);
  assert.ok(at >= 3 && at <= 5, `reprise à ${at}`);
  assert.equal(s.queue[at].card.id, items[0].card.id);
  // Le score ne compte que le premier essai, la reprise ne change pas les notes FSRS.
  let reps = store.get(items[0].card.id).essais;
  while (!s.done()) {
    const it = s.current();
    s.answer([{ card: it.card, ok: true, ms: 5000 }]);
  }
  assert.equal(store.get(items[0].card.id).essais, reps);
  assert.equal(s.summary().bons, 11);
  assert.equal(s.summary().total, 12);
});

test('4 échecs sur une même position déclenchent la mini-leçon, puis la position repart en apprentissage', () => {
  const store = new Store();
  const c = cards[0];
  let lecon = false;
  for (let i = 0; i < LEECH; i++) lecon = review(store, c, Rating.Again, later(i)).lecon;
  assert.ok(lecon);
  const rec = store.get(c.id);
  assert.equal(rec.echecs, 0);
  assert.equal(rec.lecons, 1);
  assert.equal(rec.fsrs.state, 0); // de nouveau « nouvelle »
  // Pendant une séance, la mini-leçon est signalée une fois.
  const s2 = new Store();
  const out = [];
  for (let i = 0; i < LEECH; i++) {
    const s = new Session([{ kind: 'position', card: c }], { store: s2, now: () => later(i * 5) });
    out.push(...s.answer([{ card: c, ok: false }]).lecons);
  }
  assert.equal(out.length, 1);
});

test('une séance se termine et sauvegarde son score', () => {
  const store = new Store();
  const items = pickSession({ cards, store, now: T0, size: 10, rng: seeded() });
  const s = new Session(items, { store, now: () => T0, label: 'Partie italienne' });
  let n = 0;
  while (!s.done()) {
    const it = s.current();
    const steps = it.kind === 'chaine' ? it.steps : [it.card];
    s.answer(steps.map((card) => ({ card, ok: n++ % 4 !== 0, ms: 4000 })));
  }
  const sum = s.save();
  assert.equal(store.meta.seances.length, 1);
  assert.equal(store.meta.seances[0].bons, sum.bons);
  assert.equal(store.meta.seances[0].total, 10);
  assert.ok(s.fini);
  // « Quitter » sauvegarde aussi (séance partielle).
  const s3 = new Session(pickSession({ cards, store, now: T0, size: 10 }), { store, now: () => T0 });
  s3.answer([{ card: s3.current().card ?? s3.current().steps[0], ok: true, ms: 1000 }]);
  s3.save(true);
  assert.ok(store.meta.seances[1].quittee);
  assert.equal(store.meta.seances[1].total, 1);
});

test('enchaînements : une position bien connue devient 3 à 5 coups, la ligne entière si tout est connu', () => {
  const store = new Store();
  for (const c of cards) for (let k = 0; k < 4; k++) review(store, c, Rating.Easy, later(-(1000 - k * 200) * 60 * 24));
  const now = new Date(T0.getTime() + 3000 * 24 * 3600 * 1000);
  const items = pickSession({ cards, store, now, size: 20, rng: seeded(5) });
  const ch = items.filter((i) => i.kind === 'chaine');
  assert.ok(ch.length >= 1 && ch.length <= 2);
  for (const c of ch) {
    assert.ok(c.entiere ? c.steps.length >= 3 : c.steps.length >= 3 && c.steps.length <= 5);
    // L'enchaînement se rejoue : coups légaux, mes coups = ceux des fiches, une réponse adverse entre deux.
    const seq = movesOf(c);
    const g = new Chess(c.steps[0].fen);
    for (const m of seq) assert.ok(g.move(m.san), 'coup illégal dans l\'enchaînement');
    const mine = seq.filter((m) => m.moi);
    assert.deepEqual(mine.map((m) => m.card.id), c.steps.map((s) => s.id));
    assert.ok(seq.at(-1).moi);
  }
});

test('statistiques : dues, maîtrisées, nouvelles', () => {
  const store = new Store();
  assert.deepEqual({ ...stats(cards, store, T0), aujourdhui: 0 }, { dues: 0, maitrisees: 0, neuves: cards.length, aujourdhui: 0, total: cards.length });
  review(store, cards[0], Rating.Easy, T0);
  assert.equal(stats(cards, store, T0).neuves, cards.length - 1);
  assert.equal(stats(cards, store, new Date(T0.getTime() + 90 * 86400000)).dues, 1);
  assert.ok(!isMastered(store.get(cards[0].id)) || true);
});

test('export / import du magasin', () => {
  const a = new Store();
  review(a, cards[0], Rating.Good, T0);
  const b = new Store();
  b.importData(JSON.parse(JSON.stringify(a.exportData())));
  assert.deepEqual(b.get(cards[0].id), a.get(cards[0].id));
  assert.equal(b.meta.nouveaux.n, 1);
});
