// Échiquier d'essai : jouer librement les deux camps, pour tester le plateau et les règles.

import { Board } from '../board.js';
import { h } from '../dom.js';
import { moveFr, moveNumber } from '../francais.js';
import { Chess } from '../vendor/chess.js';

export function render(view) {
  const game = new Chess();
  const host = h('div.board-host');
  const status = h('p.status', { 'aria-live': 'polite' });
  const moves = h('ol.move-list');

  const board = new Board(host, {
    dests: (sq) => game.moves({ square: sq, verbose: true }).map((m) => m.to),
    isPromotion: (from, to) => game.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion),
    onMove: (from, to, promotion) => {
      try {
        game.move({ from, to, promotion });
      } catch {
        /* coup refusé : on redessine simplement */
      }
      refresh();
    },
  });

  function refresh() {
    const hist = game.history({ verbose: true });
    const last = hist[hist.length - 1];
    board.setPosition(game.fen(), last ? { from: last.from, to: last.to } : null);
    board.setInteractive(!game.isGameOver());
    const side = game.turn() === 'w' ? 'Blancs' : 'Noirs';
    status.textContent = game.isCheckmate()
      ? `Échec et mat : les ${side === 'Blancs' ? 'Noirs' : 'Blancs'} gagnent.`
      : game.isDraw()
        ? 'Partie nulle.'
        : last
          ? `${moveNumber(hist.length - 1)} ${moveFr(last)}. Aux ${side} de jouer.`
          : 'Aux Blancs de jouer.';
    moves.replaceChildren(...hist.map((m, i) => h('li', `${moveNumber(i)} ${moveFr(m)}`)));
    moves.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }

  view.append(
    h('a.back', { href: '#/profil' }, '‹ Profil'),
    h('header.page-head', h('h1', 'Échiquier d’essai'), h('p.muted', 'Touche une pièce puis une case, ou fais-la glisser.')),
    host,
    status,
    h(
      'div.row',
      h('button.btn', { onclick: () => (game.undo(), refresh()) }, 'Annuler le coup'),
      h('button.btn', { onclick: () => board.setOrientation(board.orientation === 'white' ? 'black' : 'white') }, 'Retourner'),
      h('button.btn', { onclick: () => (game.reset(), refresh()) }, 'Recommencer'),
    ),
    moves,
  );
  refresh();
}
