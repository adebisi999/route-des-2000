// Échiquier basé sur Chessground (l'échiquier de Lichess, GPL-3.0) branché sur nos règles.
// Même interface que l'ancien échiquier (js/board.js) : on lui donne les coups possibles (dests),
// il ne connaît pas les règles.
//   new Board(host, { orientation, dests: (case) => [cases], isPromotion, onMove })
//   setPosition(fen, dernierCoup) · setArrows([{from,to,color}]) · setMarks([{square,kind}])
//   setInteractive(bool) · setOrientation('white'|'black') · wrap (élément pour les flashs)
// Sensations : glissement, rebond à la pose, onde verte sur un coup juste, tremblement sur un coup faux,
// sons et vibrations (js/retour.js), animations réglables (js/reglages.js).

import { retour } from './retour.js';
import { dureeAnim } from './reglages.js';
import { Chessground } from './vendor/chessground.js';

const FILES = 'abcdefgh';
const SQUARES = [...FILES].flatMap((f) => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => f + r));
const BRUSH = { good: 'green', bad: 'red', hint: 'yellow' };
const ROLE = { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' };

export class Board {
  constructor(host, opts = {}) {
    this.opts = opts;
    this.interactive = false;
    this.fen = '8/8/8/8/8/8/8/8 w - - 0 1';
    this.arrows = [];
    this.marks = [];
    this.nbPieces = 0;

    this.wrap = document.createElement('div');
    this.wrap.className = 'board board-cg';
    this.stage = document.createElement('div');
    this.stage.className = 'cg-stage';
    this.promo = document.createElement('div');
    this.promo.className = 'promo';
    this.promo.hidden = true;
    this.fx = document.createElement('div'); // ondes et effets par-dessus les cases
    this.fx.className = 'board-fx';
    this.wrap.append(this.stage, this.fx, this.promo);
    host.append(this.wrap);

    this.cg = Chessground(this.stage, {
      orientation: opts.orientation ?? 'white',
      coordinates: true,
      animation: { enabled: true, duration: dureeAnim() },
      movable: { free: false, showDests: true, events: { after: (from, to) => this.after(from, to) } },
      premovable: { enabled: false },
      predroppable: { enabled: false },
      draggable: { enabled: true, distance: 3, autoDistance: true, showGhost: true },
      selectable: { enabled: true },
      highlight: { lastMove: true, check: true },
      drawable: { enabled: false, visible: true },
      disableContextMenu: true,
    });
  }

  /** Cases d'arrivée possibles pour chaque case de départ (format attendu par Chessground). */
  destsMap() {
    const turn = this.fen.split(' ')[1] === 'b' ? 'black' : 'white';
    const map = new Map();
    for (const sq of SQUARES) {
      const d = this.opts.dests?.(sq) ?? [];
      if (d.length) map.set(sq, d);
    }
    return { turn, map };
  }

  applyMovable() {
    const { turn, map } = this.destsMap();
    this.cg.set({ turnColor: turn, movable: { color: this.interactive ? turn : undefined, dests: this.interactive ? map : new Map() } });
  }

  setPosition(fen, lastMove = null) {
    this.fen = fen;
    this.nbPieces = fen.split(' ')[0].replace(/[\d/]/g, '').length;
    this.promo.hidden = true;
    this.cg.set({ animation: { enabled: true, duration: dureeAnim() }, fen, lastMove: lastMove ? [lastMove.from, lastMove.to] : undefined });
    this.applyMovable();
  }

  setInteractive(on) {
    this.interactive = on;
    this.cg.cancelMove?.();
    this.applyMovable();
  }

  setOrientation(o) {
    this.cg.set({ orientation: o });
  }

  setArrows(arrows = []) {
    this.arrows = arrows;
    this.drawShapes();
  }

  setMarks(marks = []) {
    this.marks = marks;
    this.drawShapes();
    for (const m of marks) {
      if (m.kind === 'good') this.celebrate('good', m.square);
      if (m.kind === 'bad') this.celebrate('bad', m.square);
    }
  }

  drawShapes() {
    this.cg.setAutoShapes([
      ...this.marks.map((m) => ({ orig: m.square, brush: BRUSH[m.kind] ?? 'yellow' })),
      ...this.arrows.map((a) => ({ orig: a.from, dest: a.to, brush: a.color ?? 'green' })),
    ]);
  }

  /** Position d'une case sur l'échiquier, en pourcentage (pour placer un effet). */
  squareBox(sq) {
    const f = FILES.indexOf(sq[0]);
    const r = Number(sq[1]) - 1;
    const white = this.cg.state.orientation === 'white';
    return { x: (white ? f : 7 - f) * 12.5, y: (white ? 7 - r : r) * 12.5 };
  }

  /** Onde verte (coup juste) ou tremblement rouge (coup faux). */
  celebrate(kind, sq) {
    retour(kind === 'good' ? 'good' : 'bad');
    if (dureeAnim() === 0) return;
    if (kind === 'bad') {
      this.wrap.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }],
        { duration: 250, easing: 'ease-out' },
      );
    }
    const { x, y } = this.squareBox(sq);
    const wave = document.createElement('div');
    wave.className = `wave wave-${kind}`;
    wave.style.cssText = `left:${x}%;top:${y}%`;
    this.fx.append(wave);
    wave.animate(
      kind === 'good'
        ? [{ transform: 'scale(.4)', opacity: 0.9 }, { transform: 'scale(2.6)', opacity: 0 }]
        : [{ opacity: 0.9 }, { opacity: 0.1 }, { opacity: 0.9 }, { opacity: 0 }],
      { duration: kind === 'good' ? 300 : 250, easing: 'ease-out', fill: 'forwards' },
    ).onfinish = () => wave.remove();
  }

  /** Son et vibration d'un coup joué (capture ou non), pour les écrans qui animent eux-mêmes. */
  sound(kind) {
    retour(kind);
  }

  after(from, to) {
    if (this.opts.isPromotion?.(from, to)) return this.askPromotion(from, to);
    retour(this.cg.state.pieces.size < this.nbPieces ? 'capture' : 'move');
    this.opts.onMove?.(from, to);
  }

  askPromotion(from, to) {
    const color = this.fen.split(' ')[1] === 'b' ? 'black' : 'white';
    this.promo.replaceChildren();
    const box = document.createElement('div');
    box.className = 'promo-box';
    const names = { q: 'Dame', r: 'Tour', b: 'Fou', n: 'Cavalier' };
    for (const t of ['q', 'r', 'b', 'n']) {
      const b = document.createElement('button');
      b.className = 'promo-piece';
      b.setAttribute('aria-label', names[t]);
      const p = document.createElement('piece');
      p.className = `${color} ${ROLE[t]}`;
      b.append(p);
      b.onclick = () => {
        this.promo.hidden = true;
        this.opts.onMove?.(from, to, t);
      };
      box.append(b);
    }
    const cancel = document.createElement('button');
    cancel.className = 'btn';
    cancel.textContent = 'Annuler';
    cancel.onclick = () => this.setPosition(this.fen);
    this.promo.append(box, cancel);
    this.promo.hidden = false;
  }

  destroy() {
    this.cg.destroy();
  }
}
