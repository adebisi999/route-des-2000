// Pratiquer : entraînement rapide sur l'échiquier, au rythme des flashcards.
// Pas de carte à retourner, pas de note à donner : les notes sont déduites des coups (voir pratique.js).
// Adresses : #/ouverture/<id>/pratiquer (une ouverture) et #/pratiquer (toutes mes ouvertures).

import { Board } from '../board.js';
import { getStore } from '../cartes.js';
import { h, progressBar } from '../dom.js';
import { moveFr } from '../francais.js';
import { loadIndex } from '../openings.js';
import { loadCards, seenLinesOf } from '../positions.js';
import { Session, movesOf, newLeft, pickSession, stats } from '../pratique.js';
import { getState, markActivity } from '../storage.js';
import { Chess } from '../vendor/chess.js';

const OPP_DELAY = 450;
const NEXT_DELAY = 1000; // coup juste : position suivante après 1 seconde

/** Première phrase, la plus courte possible. */
export function shortIdea(text) {
  const first = (text.match(/^.*?[.!?](?=\s|$)/) ?? [text])[0];
  return first.length > 90 ? first.slice(0, 87).replace(/\s+\S*$/, '') + '…' : first;
}

const sideName = (c) => (c === 'w' ? 'Les Blancs jouent' : 'Les Noirs jouent');
const clock = (ms) => `${Math.floor(ms / 60000)} min ${String(Math.round((ms % 60000) / 1000)).padStart(2, '0')} s`;

function bip(store, ok) {
  if (!store.meta.sons) return;
  try {
    const ctx = (bip.ctx ??= new (window.AudioContext || window.webkitAudioContext)());
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = ok ? 660 : 220;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.12);
  } catch {
    /* pas de son possible : tant pis */
  }
}

/** Les ouvertures d'une séance « Pratiquer tout » : celles où j'ai appris une ligne, sinon toutes. */
export async function openingsForAll() {
  const ready = (await loadIndex()).filter((e) => e.statut === 'pret').map((e) => e.id);
  const started = ready.filter((id) => Object.values(getState().ouvertures[id]?.lignes ?? {}).some((l) => l.vue));
  return started.length ? started : ready;
}

export async function render(view, { id } = {}) {
  const index = await loadIndex();
  const entry = id ? index.find((e) => e.id === id) : null;
  const back = id ? `#/ouverture/${id}` : '#/accueil';
  const timers = [];
  let session = null;
  view.append(h('a.back', { href: back }, id ? `‹ ${entry?.nom ?? 'Ouverture'}` : '‹ Accueil'));
  const stage = h('div.pr');
  view.append(stage);
  if (id && !entry) {
    stage.append(h('p.card', 'Ouverture introuvable.'));
    return;
  }

  const store = await getStore();
  const ids = id ? [id] : await openingsForAll();
  const cards = await loadCards(ids);
  const label = id ? entry.nom : 'Toutes mes ouvertures';

  function start(items) {
    session = new Session(items, { store, label });
    next();
  }

  function begin() {
    const items = pickSession({ cards, store, seenLines: seenLinesOf(getState()) });
    if (!items.length) {
      const s = stats(cards, store);
      stage.replaceChildren(
        h(
          'section.card',
          h('h2', 'Rien à pratiquer pour l’instant'),
          h('p', newLeft(store) === 0 ? 'Tu as vu toutes les nouvelles positions du jour. Les autres reviendront quand il sera temps.' : 'Toutes tes positions sont à jour : elles reviendront quand il sera temps.'),
          h('p.muted', `${s.maitrisees} position${s.maitrisees > 1 ? 's' : ''} maîtrisée${s.maitrisees > 1 ? 's' : ''} sur ${s.total}.`),
          h('div.row', id ? h('a.btn.primary', { href: `#/ouverture/${id}/apprendre` }, 'Apprendre une ligne') : h('a.btn.primary', { href: '#/ouvertures' }, 'Voir les ouvertures'), h('a.btn', { href: back }, 'Retour')),
        ),
      );
      return;
    }
    start(items);
  }

  function next() {
    if (session.done()) return finish();
    play(session.current());
  }

  function leave() {
    timers.forEach(clearTimeout);
    session.save(true);
    markActivity('revisions');
    location.hash = back;
  }

  /** Un élément : une position, ou un enchaînement de plusieurs de mes coups. */
  function play(item) {
    timers.forEach(clearTimeout);
    const steps = item.kind === 'chaine' ? item.steps : [item.card];
    const first = steps[0];
    const game = new Chess(first.fen);
    const seq = movesOf(item);
    let k = 0;
    let hint = false;
    let t0 = performance.now();
    const results = [];

    const fill = h('div.progress-fill');
    const bar = h('div.progress', { role: 'progressbar', 'aria-label': 'Avancement de la séance' }, fill);
    const { fait, sur } = session.progress;
    fill.style.width = `${Math.round((fait / sur) * 100)}%`;
    const score = h('span.pr-score', `${session.bons}/${fait}`);
    const consigne = h('p.pr-consigne', sideName(first.couleur), item.kind === 'chaine' ? h('span.muted', ` · ${item.entiere ? 'la ligne entière' : `${steps.length} coups de suite`}`) : first.type === 'repondre' ? h('span.muted', ' · l’adversaire a dévié') : null);
    const host = h('div.board-host');
    const card = h('section.card.pr-card', { hidden: true, 'aria-live': 'polite' });
    const actions = h('div.row.pr-actions');
    stage.replaceChildren(h('div.pr-top', h('button.btn.small', { onclick: leave }, 'Quitter'), bar, score), consigne, host, card, actions);

    const board = new Board(host, {
      orientation: first.couleur === 'w' ? 'white' : 'black',
      dests: (sq) => game.moves({ square: sq, verbose: true }).map((m) => m.to),
      isPromotion: (from, to) => game.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion),
      onMove: (from, to, promotion) => {
        const m = game.moves({ verbose: true }).find((x) => x.from === from && x.to === to && (!x.promotion || x.promotion === (promotion ?? 'q')));
        mine(m ?? null);
      },
    });
    const flash = (kind) => {
      board.wrap.classList.remove('flash-good', 'flash-bad');
      if (kind) board.wrap.classList.add(`flash-${kind}`);
    };
    const refresh = (lastUci) => board.setPosition(game.fen(), lastUci ? { from: lastUci.slice(0, 2), to: lastUci.slice(2, 4) } : null);
    const expected = () => seq[k];

    function ask() {
      flash(null);
      board.setArrows([]);
      board.setMarks([]);
      card.hidden = true;
      hint = false;
      t0 = performance.now();
      board.setInteractive(true);
      actions.replaceChildren(
        h('button.btn', { onclick: showHint }, 'Indice'),
        h('button.btn', { onclick: () => fail(null) }, 'Passer'),
      );
    }

    function showHint() {
      hint = true;
      const m = new Chess(game.fen()).move(expected().san);
      board.setMarks([{ square: m.from, kind: 'hint' }]);
    }

    function mine(m) {
      if (!m) return refresh(null);
      if (m.san === expected().san) return good(m);
      fail(m);
    }

    function good(m) {
      const exp = expected();
      board.setInteractive(false);
      const ms = performance.now() - t0;
      results.push({ card: exp.card, ok: true, hint, ms });
      game.move(exp.san);
      refresh(m.from + m.to);
      board.setMarks([{ square: m.to, kind: 'good' }]);
      flash('good');
      bip(store, true);
      card.replaceChildren(h('p', h('b', 'Bien. '), shortIdea(exp.card.explication)));
      card.hidden = false;
      actions.replaceChildren();
      k++;
      timers.push(setTimeout(advance, k >= seq.length ? NEXT_DELAY : 600));
    }

    function fail(m) {
      const exp = expected();
      board.setInteractive(false);
      results.push({ card: exp.card, ok: false, hint, ms: performance.now() - t0, passe: !m });
      const good = new Chess(game.fen()).move(exp.san);
      refresh(null);
      board.setMarks(m ? [{ square: m.to, kind: 'bad' }] : []);
      board.setArrows([...(m ? [{ from: m.from, to: m.to, color: 'red' }] : []), { from: good.from, to: good.to, color: 'green' }]);
      flash('bad');
      bip(store, false);
      card.replaceChildren(
        h('p', h('b', m ? 'Pas ce coup. ' : 'Le coup était '), m ? ['Le bon coup : ', h('b', moveFr(good)), '.'] : h('b', moveFr(good))),
        h('p', exp.card.explication),
      );
      card.hidden = false;
      actions.replaceChildren(h('button.btn.primary', { onclick: () => ((game.move(exp.san), k++), refresh(good.from + good.to), flash(null), board.setArrows([]), board.setMarks([]), advance()) }, 'Compris'));
    }

    /** Après mon coup : réponses de l'adversaire, puis mon coup suivant ou la fin de l'élément. */
    function advance() {
      if (k >= seq.length) return end();
      if (seq[k].moi) return ask();
      board.setArrows([]);
      board.setMarks([]);
      card.hidden = true;
      flash(null);
      timers.push(
        setTimeout(() => {
          const mv = game.move(seq[k].san);
          k++;
          refresh(mv.from + mv.to);
          advance();
        }, OPP_DELAY),
      );
    }

    function end() {
      const { lecons } = session.answer(results);
      markActivity('revisions');
      if (lecons.length) return lesson(lecons[0], () => next());
      next();
    }

    refresh(first.dernierCoup);
    ask();
  }

  /** Mini-leçon : après 4 échecs sur la même position. */
  function lesson(c, then) {
    const game = new Chess(c.fen);
    const mv = game.move(c.san);
    const host = h('div.board-host');
    stage.replaceChildren(
      h('section.card', h('h2', 'Mini-leçon'), h('p', `Cette position t’a posé problème plusieurs fois. Le coup : `, h('b', moveFr(mv)), '.'), h('p', c.explication), h('p', h('b', 'Plan : '), c.ensuite.plan), h('p.muted.small', 'Elle repart en apprentissage : tu la reverras bientôt.')),
      host,
      h('div.row', h('button.btn.primary', { onclick: then }, 'Compris')),
    );
    const b = new Board(host, { orientation: c.couleur === 'w' ? 'white' : 'black' });
    b.setPosition(c.fen, c.dernierCoup ? { from: c.dernierCoup.slice(0, 2), to: c.dernierCoup.slice(2, 4) } : null);
    b.setArrows([{ from: mv.from, to: mv.to, color: 'green' }]);
  }

  function finish() {
    const s = session.save();
    markActivity('revisions');
    const s2 = stats(cards, store);
    stage.replaceChildren(
      h(
        'section.card.pr-end',
        h('h2', 'Séance terminée'),
        h('p.score', `${s.bons}/${s.total}`),
        progressBar(s.total ? s.bons / s.total : 0, 'Score'),
        h('p.muted', `Durée : ${clock(s.ms)}`, s.aides ? ` · ${s.aides} avec indice` : ''),
        s.ratees.length ? h('p', h('b', `${s.ratees.length} position${s.ratees.length > 1 ? 's' : ''} à retravailler.`)) : h('p', h('b', 'Aucune erreur, bravo !')),
        h('p.muted.small', `${s2.maitrisees} maîtrisée${s2.maitrisees > 1 ? 's' : ''} sur ${s2.total} · ${s2.aujourdhui} encore possible${s2.aujourdhui > 1 ? 's' : ''} aujourd’hui.`),
        h(
          'div.row',
          s.ratees.length ? h('button.btn.primary', { onclick: () => start(s.ratees.map((card) => ({ kind: 'position', card }))) }, 'Refaire les erreurs') : null,
          h('button.btn' + (s.ratees.length ? '' : '.primary'), { onclick: begin }, 'Nouvelle séance'),
          h('a.btn', { href: back }, 'Terminer'),
        ),
      ),
    );
  }

  begin();
  return () => {
    timers.forEach(clearTimeout);
    if (session && !session.fini && session.i > 0) session.save(true);
  };
}
