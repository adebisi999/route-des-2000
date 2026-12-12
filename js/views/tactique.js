// Tactique : problèmes de 2 à 10 coups (mes coups), mat, combinaison ou finale.
// Je joue mes coups, l'adversaire répond tout seul. Un autre coup aussi gagnant est accepté
// (vérifié par Stockfish dans le navigateur). Après une erreur : un indice, puis la solution.

import { Board } from '../board-cg.js';
import { h, toast } from '../dom.js';
import { engineReady, evaluate, scoreOf } from '../engine.js';
import { moveFr } from '../francais.js';
import { loadIndex } from '../openings.js';
import { adaptiveRange, filesToLoad, pickProblem, uciMove, updateLevel } from '../problemes.js';
import { getState, markActivity, update } from '../storage.js';
import { Chess } from '../vendor/chess.js';

const DUREES = ['adaptatif', 2, 3, 4, 5, 6, 7, 8, 10];
const CATS = [
  ['toutes', 'Toutes'],
  ['mat', 'Mats'],
  ['combinaison', 'Combinaisons'],
  ['finale', 'Finales'],
];
const fileCache = new Map();
const loadFile = (f) => {
  if (!fileCache.has(f)) fileCache.set(f, fetch(`data/problemes/${f}`).then((r) => (r.ok ? r.json() : [])));
  return fileCache.get(f);
};
let indexCache;

export async function render(view) {
  const timers = [];
  const t = getState().tactique;
  t.duree ??= 'adaptatif';
  t.categorie ??= 'toutes';
  t.mesOuvertures ??= false;
  indexCache ??= fetch('data/problemes/index.json').then((r) => r.json());
  const index = await indexCache.catch(() => null);
  const names = Object.fromEntries((await loadIndex()).map((e) => [e.id, e.nom]));

  view.append(h('header.page-head', h('h1', 'Tactique'), h('p.muted', 'Trouve la suite gagnante. L’adversaire répond tout seul.')));
  if (!index?.total) {
    view.append(h('p.card', 'Les problèmes ne sont pas encore installés.'));
    return;
  }

  const settings = h('section.card.settings');
  const stage = h('div');
  view.append(settings, stage);

  function drawSettings() {
    const s = getState().tactique;
    const range = s.duree === 'adaptatif' ? adaptiveRange(s.niveau) : [s.duree, s.duree];
    settings.replaceChildren(
      h('div.row.between', h('span', 'Niveau ', h('b', String(s.niveau))), h('span.muted', `${s.resolus} réussis · ${s.rates} ratés`)),
      h('div.muted.small', 'Durée (mes coups)'),
      h(
        'div.chips',
        ...DUREES.map((d) =>
          h('button.chip', { class: s.duree === d ? 'on' : '', 'aria-pressed': s.duree === d, onclick: () => (update((x) => (x.tactique.duree = d)), drawSettings(), next()) }, d === 'adaptatif' ? `Adaptatif (${range[0]}-${range[1]})` : String(d)),
        ),
      ),
      h(
        'div.chips',
        ...CATS.map(([id, label]) =>
          h('button.chip', { class: s.categorie === id ? 'on' : '', 'aria-pressed': s.categorie === id, onclick: () => (update((x) => (x.tactique.categorie = id)), drawSettings(), next()) }, label),
        ),
        h('button.chip', { class: s.mesOuvertures ? 'on' : '', 'aria-pressed': s.mesOuvertures, onclick: () => (update((x) => (x.tactique.mesOuvertures = !x.tactique.mesOuvertures)), drawSettings(), next()) }, 'Mes ouvertures'),
        h('button.chip', { class: s.auto !== false ? 'on' : '', 'aria-pressed': s.auto !== false, onclick: () => (update((x) => (x.tactique.auto = x.tactique.auto === false)), drawSettings()) }, 'Suite auto'),
      ),
    );
  }

  async function next() {
    timers.forEach(clearTimeout);
    const s = getState().tactique;
    const range = s.duree === 'adaptatif' ? adaptiveRange(s.niveau) : [s.duree, s.duree];
    const files = filesToLoad(index, { niveau: s.niveau, categorie: s.categorie, range });
    const list = (await Promise.all(files.map(loadFile))).flat();
    let p = pickProblem(list, { niveau: s.niveau, range, mesOuvertures: s.mesOuvertures, vus: s.vus });
    if (!p && s.mesOuvertures) {
      p = pickProblem(list, { niveau: s.niveau, range, vus: s.vus });
      if (p) toast('Pas de problème de tes ouvertures à cette durée : en voici un autre.');
    }
    if (!p) {
      stage.replaceChildren(h('p.card', 'Aucun problème pour ce choix. Essaie une autre durée ou catégorie.'));
      return;
    }
    play(p);
  }

  function play(p) {
    const game = new Chess(p.fen);
    const me = game.turn();
    let i = 0; // index de mon coup attendu
    let errors = 0;
    let counted = false;
    let busy = false;
    const host = h('div.board-host');
    const card = h('section.card.explain', { 'aria-live': 'polite' });
    const actions = h('div.row');
    const side = me === 'w' ? 'Blancs' : 'Noirs';
    const head = h(
      'div.problem-head',
      { 'data-id': p.id },
      h('b', `${p.categorie === 'mat' ? `Mat en ${p.coups}` : p.categorie === 'finale' ? `Finale en ${p.coups} coups` : `Combinaison en ${p.coups} coups`}`),
      h('span.muted', ` · ${p.elo} · tu joues les ${side}`),
      p.ouverture ? h('div.muted.small', `Tiré d’une partie : ${names[p.ouverture] ?? p.ouverture}`) : null,
    );
    stage.replaceChildren(head, host, card, actions);

    const board = new Board(host, {
      orientation: me === 'w' ? 'white' : 'black',
      dests: (sq) => game.moves({ square: sq, verbose: true }).map((m) => m.to),
      isPromotion: (from, to) => game.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion),
      onMove: (from, to, promotion) => onMine(from, to, promotion ?? 'q'),
    });
    const last = p.dernierCoup ? { from: p.dernierCoup.slice(0, 2), to: p.dernierCoup.slice(2, 4) } : null;
    board.setPosition(game.fen(), last);
    board.setInteractive(true);
    card.replaceChildren(h('p', `À toi : trouve le meilleur coup pour les ${side}.`));
    showActions();

    function showActions(extra = []) {
      actions.replaceChildren(...extra, h('button.btn', { onclick: () => next() }, 'Passer'));
    }

    function record(ok) {
      if (counted) return;
      counted = true;
      update((s) => {
        const t2 = s.tactique;
        t2.niveau = updateLevel(t2.niveau, p.elo, ok);
        ok ? t2.resolus++ : t2.rates++;
        t2.vus = [...t2.vus.filter((x) => x !== p.id), p.id].slice(-5000);
      });
      markActivity('problemes');
      drawSettings();
    }

    async function onMine(from, to, promotion) {
      if (busy) return;
      const m = game.moves({ verbose: true }).find((x) => x.from === from && x.to === to && (!x.promotion || x.promotion === promotion));
      if (!m) return board.setPosition(game.fen(), last);
      const uci = m.from + m.to + (m.promotion ?? '');
      const expected = p.solution[i];
      if (uci === expected) return good(m);
      // Un autre coup : est-il aussi gagnant ?
      busy = true;
      board.setInteractive(false);
      const test = new Chess(game.fen());
      test.move(m);
      let alsoWins = test.isCheckmate();
      if (!alsoWins) {
        card.replaceChildren(h('p.muted', engineReady() ? 'Je vérifie ce coup avec Stockfish…' : 'Chargement du moteur…'));
        try {
          const ref = new Chess(game.fen());
          ref.move(uciMove(expected));
          const [mine, sol] = [await evaluate(test.fen()), ref.isCheckmate() ? { mate: 0, cp: null } : await evaluate(ref.fen())];
          const my = -scoreOf(mine); // évaluation pour moi après mon coup
          const best = sol.mate === 0 ? 100000 : -scoreOf(sol);
          alsoWins = p.categorie === 'mat' ? mine.mate !== null && mine.mate < 0 && -mine.mate <= p.coups - i - 1 : my >= 300 && my >= best - 100;
        } catch {
          alsoWins = false;
        }
      }
      busy = false;
      if (alsoWins) {
        game.move(m);
        board.setPosition(game.fen(), { from: m.from, to: m.to });
        record(true);
        return finish(true, `Ton coup ${moveFr(m)} gagne aussi : bien vu ! La solution prévue continuait autrement.`);
      }
      errors++;
      record(false);
      board.setPosition(game.fen(), last);
      board.setMarks([{ square: m.to, kind: 'bad' }]);
      board.setInteractive(true);
      const hint = h('button.btn', { onclick: () => showHint() }, 'Indice');
      const sol = h('button.btn', { onclick: () => showSolution() }, 'Voir la solution');
      card.replaceChildren(h('p', h('b', 'Pas ce coup. '), `${moveFr(m)} ne suffit pas. Réessaie.`));
      showActions(errors >= 2 ? [sol] : [hint]);
    }

    function showHint() {
      const mv = uciMove(p.solution[i]);
      const piece = game.get(mv.from);
      board.setMarks([{ square: mv.from, kind: 'hint' }]);
      card.replaceChildren(h('p', h('b', 'Indice : '), `joue avec ${{ p: 'un pion', n: 'le Cavalier', b: 'le Fou', r: 'la Tour', q: 'la Dame', k: 'le Roi' }[piece.type]} en ${mv.from}.`));
      showActions([h('button.btn', { onclick: () => showSolution() }, 'Voir la solution')]);
    }

    function good(m) {
      game.move(m);
      board.setPosition(game.fen(), { from: m.from, to: m.to });
      board.setMarks([{ square: m.to, kind: 'good' }]);
      i++;
      if (i >= p.coups) {
        record(true);
        return finish(errors === 0, errors === 0 ? 'Bravo, résolu sans faute !' : 'Résolu.');
      }
      board.setInteractive(false);
      card.replaceChildren(h('p', h('b', 'Bon coup. '), 'L’adversaire répond…'));
      timers.push(
        setTimeout(() => {
          const r = game.move(uciMove(p.reponses[i - 1]));
          board.setPosition(game.fen(), { from: r.from, to: r.to });
          board.setMarks([]);
          board.setInteractive(true);
          card.replaceChildren(h('p', `L’adversaire a joué ${moveFr(r)}. À toi.`));
        }, 550),
      );
    }

    function showSolution() {
      board.setInteractive(false);
      record(false);
      const steps = [];
      for (let k = i; k < p.coups; k++) {
        steps.push(p.solution[k]);
        if (k < p.coups - 1) steps.push(p.reponses[k]);
      }
      const shown = [];
      const tick = () => {
        const uci = steps.shift();
        if (!uci) return finish(false, `Solution : ${shown.join(', ')}.`);
        const r = game.move(uciMove(uci));
        shown.push(moveFr(r));
        board.setPosition(game.fen(), { from: r.from, to: r.to });
        timers.push(setTimeout(tick, 900));
      };
      tick();
    }

    function finish(ok, message) {
      board.setInteractive(false);
      card.replaceChildren(
        h('p', h('b', message)),
        h('p', h('b', 'Thème : '), p.theme),
        h('p', p.explication),
        p.source === 'lichess' ? h('p.muted.small', `Problème Lichess ${p.id.slice(1)} (base libre CC0).`) : h('p.muted.small', 'Problème créé et vérifié avec Stockfish.'),
      );
      showActions([h('button.btn.primary', { onclick: () => next() }, 'Problème suivant')]);
      actions.lastElementChild.remove(); // pas de « Passer » à la fin
      if (ok) {
        toast(`Niveau : ${getState().tactique.niveau}`);
        // Réussi : on enchaîne tout seul après quelques secondes (réglable avec « Suite auto »).
        if (getState().tactique.auto !== false) timers.push(setTimeout(() => next(), 3000));
      }
    }
  }

  drawSettings();
  next();
  return () => timers.forEach(clearTimeout);
}
