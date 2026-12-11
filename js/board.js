// Échiquier en SVG, pensé pour le doigt :
// - toucher une pièce puis une case, ou faire glisser la pièce ;
// - points sur les cases possibles, dernier coup surligné, flèches d'explication ;
// - choix de la pièce lors d'une promotion.
// Le plateau ne connaît pas les règles : on lui donne les coups possibles (dests).

import { pieceSymbols, pieceSvg } from './pieces.js';

const NS = 'http://www.w3.org/2000/svg';
const FILES = 'abcdefgh';
const S = 100; // taille d'une case dans le repère SVG

const ARROW_COLORS = { green: '#4caf6a', red: '#e05a5a', blue: '#4a8fe0', yellow: '#e8b84a' };

function el(name, attrs = {}) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

/** Lit la partie « pièces » d'un FEN : { e1: 'wK', … }. */
export function piecesFromFen(fen) {
  const out = {};
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) f += Number(ch);
        else {
          const color = ch === ch.toUpperCase() ? 'w' : 'b';
          out[FILES[f] + (8 - r)] = color + ch.toUpperCase();
          f++;
        }
      }
    });
  return out;
}

export class Board {
  /**
   * @param {HTMLElement} host
   * @param {object} opts
   *   orientation : 'white' | 'black'
   *   dests       : (square) => cases d'arrivée possibles (tableau), si la pièce peut bouger
   *   onMove      : (from, to, promotion) => void
   *   isPromotion : (from, to) => bool
   */
  constructor(host, opts = {}) {
    this.opts = opts;
    this.orientation = opts.orientation ?? 'white';
    this.pieces = {};
    this.lastMove = null;
    this.arrows = [];
    this.marks = [];
    this.selected = null;
    this.interactive = false;

    this.wrap = document.createElement('div');
    this.wrap.className = 'board';
    this.svg = el('svg', { viewBox: `0 0 ${8 * S} ${8 * S}`, class: 'board-svg', role: 'img', 'aria-label': 'Échiquier' });
    const defs = el('defs');
    defs.innerHTML = pieceSymbols() + this.arrowMarkers();
    this.svg.append(defs);
    this.layerSquares = el('g');
    this.layerMarks = el('g');
    this.layerPieces = el('g');
    this.layerDots = el('g');
    this.layerArrows = el('g', { class: 'arrows' });
    this.layerDrag = el('g');
    this.svg.append(this.layerSquares, this.layerMarks, this.layerPieces, this.layerDots, this.layerArrows, this.layerDrag);
    this.promo = document.createElement('div');
    this.promo.className = 'promo';
    this.promo.hidden = true;
    this.wrap.append(this.svg, this.promo);
    host.append(this.wrap);

    this.svg.addEventListener('pointerdown', (e) => this.down(e));
    this.svg.addEventListener('pointermove', (e) => this.move(e));
    this.svg.addEventListener('pointerup', (e) => this.up(e));
    this.svg.addEventListener('pointercancel', () => this.cancelDrag());
    this.drawSquares();
  }

  arrowMarkers() {
    return Object.entries(ARROW_COLORS)
      .map(
        ([name, c]) =>
          `<marker id="ah-${name}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`,
      )
      .join('');
  }

  // ----- Coordonnées -----

  xy(square) {
    const f = FILES.indexOf(square[0]);
    const r = Number(square[1]) - 1;
    return this.orientation === 'white' ? [f * S, (7 - r) * S] : [(7 - f) * S, r * S];
  }

  squareAt(clientX, clientY) {
    const rect = this.svg.getBoundingClientRect();
    const x = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    return this.orientation === 'white' ? FILES[x] + (8 - y) : FILES[7 - x] + (y + 1);
  }

  // ----- Dessin -----

  drawSquares() {
    this.layerSquares.replaceChildren();
    for (let f = 0; f < 8; f++)
      for (let r = 0; r < 8; r++) {
        const sq = FILES[f] + (r + 1);
        const [x, y] = this.xy(sq);
        this.layerSquares.append(el('rect', { x, y, width: S, height: S, class: (f + r) % 2 ? 'sq-light' : 'sq-dark' }));
      }
    // Coordonnées sur les bords
    for (let i = 0; i < 8; i++) {
      const file = this.orientation === 'white' ? FILES[i] : FILES[7 - i];
      const rank = this.orientation === 'white' ? 8 - i : i + 1;
      const t1 = el('text', { x: i * S + S - 6, y: 8 * S - 6, class: 'coord', 'text-anchor': 'end' });
      t1.textContent = file;
      const t2 = el('text', { x: 5, y: i * S + 20, class: 'coord' });
      t2.textContent = rank;
      this.layerSquares.append(t1, t2);
    }
  }

  setOrientation(o) {
    this.orientation = o;
    this.drawSquares();
    this.render();
  }

  setPosition(fen, lastMove = null) {
    this.pieces = piecesFromFen(fen);
    this.lastMove = lastMove;
    this.selected = null;
    this.render();
  }

  /** arrows : [{ from, to, color }] — color parmi green, red, blue, yellow. */
  setArrows(arrows = []) {
    this.arrows = arrows;
    this.renderArrows();
  }

  /** marks : [{ square, kind: 'good' | 'bad' | 'hint' }] */
  setMarks(marks = []) {
    this.marks = marks;
    this.render();
  }

  setInteractive(on) {
    this.interactive = on;
    if (!on) this.selected = null;
    this.render();
  }

  render() {
    this.layerMarks.replaceChildren();
    const hl = (sq, cls) => {
      const [x, y] = this.xy(sq);
      this.layerMarks.append(el('rect', { x, y, width: S, height: S, class: cls }));
    };
    if (this.lastMove) {
      hl(this.lastMove.from, 'hl-last');
      hl(this.lastMove.to, 'hl-last');
    }
    for (const m of this.marks) hl(m.square, `hl-${m.kind}`);
    if (this.selected) hl(this.selected, 'hl-sel');

    this.layerPieces.replaceChildren();
    for (const [sq, p] of Object.entries(this.pieces)) {
      if (this.drag && this.drag.from === sq && this.drag.moved) continue;
      const [x, y] = this.xy(sq);
      this.layerPieces.append(el('use', { href: `#pc-${p}`, x, y, width: S, height: S }));
    }

    this.layerDots.replaceChildren();
    if (this.selected) {
      for (const to of this.opts.dests?.(this.selected) ?? []) {
        const [x, y] = this.xy(to);
        this.layerDots.append(
          this.pieces[to]
            ? el('circle', { cx: x + S / 2, cy: y + S / 2, r: S / 2 - 5, class: 'dot-capture' })
            : el('circle', { cx: x + S / 2, cy: y + S / 2, r: S / 7, class: 'dot' }),
        );
      }
    }
    this.renderArrows();
  }

  renderArrows() {
    this.layerArrows.replaceChildren();
    for (const a of this.arrows) {
      const [x1, y1] = this.xy(a.from).map((v) => v + S / 2);
      const [x2, y2] = this.xy(a.to).map((v) => v + S / 2);
      const len = Math.hypot(x2 - x1, y2 - y1);
      const k = (len - 30) / len; // la pointe s'arrête avant le centre de la case
      const color = a.color ?? 'green';
      this.layerArrows.append(
        el('line', {
          x1,
          y1,
          x2: x1 + (x2 - x1) * k,
          y2: y1 + (y2 - y1) * k,
          stroke: ARROW_COLORS[color],
          'stroke-width': 16,
          'stroke-linecap': 'round',
          opacity: 0.85,
          'marker-end': `url(#ah-${color})`,
        }),
      );
    }
  }

  // ----- Toucher et glisser -----

  canMoveFrom(sq) {
    return this.interactive && (this.opts.dests?.(sq) ?? []).length > 0;
  }

  down(e) {
    if (!this.interactive || !this.promo.hidden) return;
    const sq = this.squareAt(e.clientX, e.clientY);
    if (!sq) return;
    e.preventDefault();
    if (this.selected && sq !== this.selected && (this.opts.dests?.(this.selected) ?? []).includes(sq)) {
      this.tryMove(this.selected, sq);
      return;
    }
    if (this.canMoveFrom(sq)) {
      this.selected = sq;
      this.drag = { from: sq, startX: e.clientX, startY: e.clientY, moved: false };
      this.svg.setPointerCapture(e.pointerId);
    } else this.selected = null;
    this.render();
  }

  move(e) {
    const d = this.drag;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
    if (!d.moved) {
      d.moved = true;
      this.render();
    }
    const rect = this.svg.getBoundingClientRect();
    const k = (8 * S) / rect.width;
    const x = (e.clientX - rect.left) * k - S * 0.6;
    const y = (e.clientY - rect.top) * k - S * 0.9; // un peu au-dessus du doigt
    this.layerDrag.replaceChildren(
      el('use', { href: `#pc-${this.pieces[d.from]}`, x, y, width: S * 1.2, height: S * 1.2, class: 'dragging' }),
    );
  }

  up(e) {
    const d = this.drag;
    this.drag = null;
    this.layerDrag.replaceChildren();
    if (!d || !d.moved) return this.render();
    const to = this.squareAt(e.clientX, e.clientY);
    if (to && to !== d.from && (this.opts.dests?.(d.from) ?? []).includes(to)) this.tryMove(d.from, to);
    else this.render();
  }

  cancelDrag() {
    this.drag = null;
    this.layerDrag.replaceChildren();
    this.render();
  }

  tryMove(from, to) {
    this.selected = null;
    if (this.opts.isPromotion?.(from, to)) {
      this.askPromotion(from, to);
      return;
    }
    // On montre le coup tout de suite ; la vue redonnera la bonne position ensuite.
    this.pieces[to] = this.pieces[from];
    delete this.pieces[from];
    this.render();
    this.opts.onMove?.(from, to);
  }

  askPromotion(from, to) {
    const color = this.pieces[from][0];
    this.promo.replaceChildren();
    const box = document.createElement('div');
    box.className = 'promo-box';
    const names = { q: 'Dame', r: 'Tour', b: 'Fou', n: 'Cavalier' };
    for (const t of ['q', 'r', 'b', 'n']) {
      const b = document.createElement('button');
      b.className = 'promo-piece';
      b.setAttribute('aria-label', names[t]);
      b.innerHTML = pieceSvg(color, t, 56);
      b.onclick = () => {
        this.promo.hidden = true;
        this.opts.onMove?.(from, to, t);
      };
      box.append(b);
    }
    const cancel = document.createElement('button');
    cancel.className = 'btn';
    cancel.textContent = 'Annuler';
    cancel.onclick = () => {
      this.promo.hidden = true;
      this.render();
    };
    this.promo.append(box, cancel);
    this.promo.hidden = false;
  }
}
