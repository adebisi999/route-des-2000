// Les trois modes d'une ouverture :
//   Apprendre  — coup par coup, flèche + carte d'explication, « Que faire ensuite » à la fin.
//   Réviser    — les lignes dues (répétition espacée), sans flèche ; l'erreur est expliquée.
//   (Pratiquer, l'entraînement rapide, est dans views/pratique.js.)

import { Board } from '../board.js';
import { h, toast } from '../dom.js';
import { moveFr, moveNumber } from '../francais.js';
import { loadIndex, loadOpening } from '../openings.js';
import { getState, markActivity, update } from '../storage.js';
import { Drill, dueLines, findLine, lineRecord, markLearned, nextNewLine, scheduleLine, seenLines } from '../trainer.js';
import { Chess } from '../vendor/chess.js';

const MODES = { apprendre: 'Apprendre', reviser: 'Réviser' };
const OPP_DELAY = 550;

/** Coup chess.js complet (from, to, flags…) à partir d'un SAN, dans la position de `game`. */
function verbose(game, san) {
  const g = new Chess(game.fen());
  return g.move(san);
}

function makeBoard(host, game, orientation, onMyMove) {
  return new Board(host, {
    orientation,
    dests: (sq) => game.moves({ square: sq, verbose: true }).map((m) => m.to),
    isPromotion: (from, to) => game.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion),
    onMove: (from, to, promotion) => {
      const m = game.moves({ verbose: true }).find((x) => x.from === from && x.to === to && (!x.promotion || x.promotion === (promotion ?? 'q')));
      onMyMove(m ?? null);
    },
  });
}

function show(board, game) {
  const last = game.history({ verbose: true }).at(-1);
  board.setPosition(game.fen(), last ? { from: last.from, to: last.to } : null);
}

const ensuiteCard = (line) =>
  h(
    'section.card.ensuite',
    h('h2', 'Que faire ensuite'),
    h('p', h('b', 'Placement : '), line.ensuite.placement),
    h('p', h('b', 'Plan : '), line.ensuite.plan),
    h('p', h('b', 'Piège : '), line.ensuite.piege),
    line.aVerifier ? h('p.muted.small', '⚠ À vérifier : ', line.aVerifier) : null,
  );

export async function render(view, { id, mode, ligne }) {
  const entry = (await loadIndex()).find((e) => e.id === id);
  const opening = entry?.statut === 'pret' ? await loadOpening(id) : null;
  if (!opening || !MODES[mode]) {
    view.append(h('p', 'Ce mode n’est pas disponible.'), h('a.btn', { href: `#/ouverture/${id}` }, 'Retour'));
    return;
  }
  const myColor = opening.couleur === 'blancs' ? 'w' : 'b';
  const orientation = myColor === 'w' ? 'white' : 'black';
  view.append(h('a.back', { href: `#/ouverture/${id}` }, `‹ ${opening.nom}`));
  const ctx = { view, opening, myColor, orientation, timers: [] };
  if (mode === 'apprendre') learn(ctx, ligne);
  else if (mode === 'reviser') review(ctx);
  else practice(ctx);
  return () => ctx.timers.forEach(clearTimeout);
}

// ---------------------------------------------------------------- Apprendre

function learn(ctx, lineId) {
  const { view, opening, myColor, orientation } = ctx;
  const line = (lineId && findLine(opening, lineId)) || nextNewLine(opening, getState()) || findLine(opening, opening.chapitres[0].lignes[0].id);
  const chapter = opening.chapitres.find((c) => c.id === line.chapitre);
  const game = new Chess();
  let i = 0; // demi-coups joués

  const host = h('div.board-host');
  const card = h('section.card.explain', { 'aria-live': 'polite' });
  const counter = h('span.muted');
  const back = h('button.btn', { onclick: () => step(-1) }, '‹ Retour');
  const next = h('button.btn.primary', { onclick: () => step(1) }, 'Suivant ›');
  const end = h('div');
  const board = makeBoard(host, game, orientation, (m) => {
    const exp = line.coups[i];
    if (m && m.san === exp.san) step(1);
    else {
      toast('Ce n’est pas le coup de la ligne : suis la flèche verte.');
      refresh();
    }
  });

  view.append(
    h('header.page-head', h('h1', 'Apprendre'), h('p.muted', `${chapter.nom} — ${line.nom}`)),
    host,
    h('div.row.between', back, counter, next),
    card,
    end,
  );

  function step(d) {
    if (d > 0 && i < line.coups.length) {
      game.move(line.coups[i].san);
      i++;
    } else if (d < 0 && i > 0) {
      game.undo();
      i--;
    }
    refresh();
  }

  function refresh() {
    show(board, game);
    counter.textContent = `coup ${Math.min(i + 1, line.coups.length)} / ${line.coups.length}`;
    back.disabled = i === 0;
    end.replaceChildren();
    if (i >= line.coups.length) {
      board.setArrows([]);
      board.setInteractive(false);
      next.disabled = true;
      const prev = line.coups[i - 1];
      card.replaceChildren(h('p', h('b', 'Ligne terminée. '), `Dernier coup : ${moveFr(game.history({ verbose: true }).at(-1))}. ${prev.explication}`));
      finish();
      return;
    }
    next.disabled = false;
    const c = line.coups[i];
    const m = verbose(game, c.san);
    const mine = game.turn() === myColor;
    board.setArrows([{ from: m.from, to: m.to, color: mine ? 'green' : 'blue' }]);
    board.setInteractive(mine);
    card.replaceChildren(
      ...[
        h('p.explain-head', mine ? 'À toi : ' : 'L’adversaire : ', h('b', `${moveNumber(i)} ${moveFr(m)}`)),
        h('p', c.explication),
        mine ? h('p.muted.small', 'Joue le coup sur l’échiquier, ou touche « Suivant ».') : null,
      ].filter(Boolean),
    );
  }

  function finish() {
    let first = false;
    update((s) => {
      const rec = lineRecord(s, opening.id, line.id);
      first = !rec.vue;
      markLearned(rec);
    });
    if (first) markActivity('lignes');
    const following = nextNewLine(opening, getState());
    end.append(
      ensuiteCard(line),
      h(
        'div.row',
        following ? h('a.btn.primary', { href: `#/ouverture/${opening.id}/apprendre/${following.id}` }, 'Ligne suivante') : h('a.btn.primary', { href: `#/ouverture/${opening.id}/pratiquer` }, 'Tout est vu : pratiquer'),
        h('button.btn', { onclick: () => { while (i > 0) step(-1); } }, 'Revoir cette ligne'),
      ),
    );
  }

  refresh();
}

// ---------------------------------------------------------------- Réviser et Pratiquer

/**
 * Joue une partie d'entraînement sans aide. À la fin, onEnd(drill) est appelé.
 * Une erreur est expliquée, puis le bon coup est joué pour continuer.
 */
function runDrill(ctx, host, lines, { onEnd, label }) {
  const { myColor, orientation, timers } = ctx;
  const game = new Chess();
  const drill = new Drill(lines, myColor);
  const card = h('section.card.explain', { 'aria-live': 'polite' });
  const status = h('p.status');
  const boardHost = h('div.board-host');
  const board = makeBoard(boardHost, game, orientation, (m) => {
    if (!m) return show(board, game);
    delete card.dataset.intro;
    board.setInteractive(false);
    const exp = drill.expected();
    if (drill.tryMine(m.san)) {
      game.move(m.san);
      show(board, game);
      board.setMarks([{ square: m.to, kind: 'good' }]);
      card.replaceChildren(h('p', h('b', 'Bien joué. '), exp.explication));
      advance();
    } else {
      show(board, game);
      const good = verbose(game, exp.san);
      board.setMarks([{ square: m.to, kind: 'bad' }]);
      board.setArrows([{ from: m.from, to: m.to, color: 'red' }, { from: good.from, to: good.to, color: 'green' }]);
      card.replaceChildren(
        h('p', h('b', 'Pas ce coup. '), `Tu as joué ${moveFr(m)}. Le coup de la ligne était `, h('b', moveFr(good)), '.'),
        h('p', exp.explication),
        h('button.btn.primary', { onclick: (e) => { e.currentTarget.remove(); goOn(); } }, 'Continuer'),
      );
      const ply = drill.ply;
      const goOn = () => {
        if (drill.ply !== ply) return; // déjà fait
        drill.playExpected();
        game.move(exp.san);
        board.setArrows([]);
        board.setMarks([]);
        show(board, game);
        advance();
      };
    }
    updateStatus();
  });
  host.replaceChildren(boardHost, status, card);

  function updateStatus() {
    status.textContent = `${label} — ${drill.good} bon${drill.good > 1 ? 's' : ''} coup${drill.good > 1 ? 's' : ''}, ${drill.errors} erreur${drill.errors > 1 ? 's' : ''}`;
  }

  function advance() {
    if (drill.done()) {
      board.setInteractive(false);
      return onEnd(drill, card);
    }
    if (drill.isMyTurn()) {
      board.setInteractive(true);
      return;
    }
    timers.push(
      setTimeout(() => {
        board.setArrows([]);
        board.setMarks([]);
        const mv = drill.opponentMove();
        const full = game.move(mv.san);
        show(board, game);
        if (drill.done()) return advance();
        board.setInteractive(true);
        if (!card.textContent || card.dataset.intro) {
          delete card.dataset.intro;
          card.replaceChildren(h('p.muted', 'À toi de jouer.'));
        }
        status.dataset.last = `${moveNumber(drill.ply - 1)} ${moveFr(full)}`;
        updateStatus();
        status.textContent += ` · l’adversaire a joué ${moveFr(full)}`;
      }, OPP_DELAY),
    );
  }

  show(board, game);
  updateStatus();
  card.replaceChildren(h('p.muted', myColor === 'w' ? 'À toi de jouer le premier coup.' : 'L’adversaire commence.'));
  card.dataset.intro = '1';
  advance();
  return drill;
}

function review(ctx) {
  const { view, opening } = ctx;
  const queue = dueLines(opening, getState());
  view.append(h('header.page-head', h('h1', 'Réviser'), h('p.muted', 'Sans flèche : retrouve les coups de tes lignes.')));
  if (!queue.length) {
    const seen = seenLines(opening, getState()).length;
    view.append(
      h('p.card', seen ? 'Rien à réviser pour l’instant. Les lignes reviennent quand il est temps de les revoir.' : 'Apprends d’abord une ligne : elle viendra ensuite en révision.'),
      h('div.row', h('a.btn.primary', { href: `#/ouverture/${opening.id}/apprendre` }, 'Apprendre'), h('a.btn', { href: `#/ouverture/${opening.id}/pratiquer` }, 'Pratiquer')),
    );
    return;
  }
  const host = h('div');
  const info = h('p.muted');
  view.append(info, host);
  let k = 0;
  const one = () => {
    const line = queue[k];
    info.textContent = `Ligne ${k + 1} sur ${queue.length} : ${line.nom}`;
    runDrill(ctx, host, [line], {
      label: 'Révision',
      onEnd: (drill, card) => {
        const ok = drill.errors === 0;
        update((s) => scheduleLine(lineRecord(s, opening.id, line.id), ok));
        markActivity('revisions');
        card.replaceChildren(
          h('p', h('b', ok ? 'Bien joué : ligne parfaite !' : 'Ligne terminée.'), ok ? ' Elle reviendra plus tard.' : ' Elle reviendra bientôt pour la retravailler.'),
          h('div.row', k + 1 < queue.length ? h('button.btn.primary', { onclick: () => { k++; one(); } }, 'Ligne suivante') : h('a.btn.primary', { href: `#/ouverture/${opening.id}` }, 'Révisions finies')),
        );
      },
    });
  };
  one();
}
