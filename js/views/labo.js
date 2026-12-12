// Page cachée #/labo-echiquier : un bouton par animation, pour les essayer et les mesurer.

import { Board } from '../board-cg.js';
import { h } from '../dom.js';
import { getReglages } from '../reglages.js';
import { confettis, retour } from '../retour.js';
import { Chess } from '../vendor/chess.js';

export function render(view) {
  const game = new Chess();
  const host = h('div.board-host');
  const status = h('p.status', 'Touche un bouton ou joue sur l’échiquier.');
  let streak = 0;
  const badge = h('div.streak-badge');
  const fresh = () => game.load('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');
  fresh();
  const board = new Board(host, {
    orientation: 'white',
    dests: (sq) => game.moves({ square: sq, verbose: true }).map((m) => m.to),
    isPromotion: (from, to) => game.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion),
    onMove: (from, to, promotion) => {
      game.move({ from, to, promotion: promotion ?? 'q' });
      board.setPosition(game.fen(), { from, to });
    },
  });
  const show = (last) => board.setPosition(game.fen(), last);
  const play = (san) => {
    const m = game.move(san);
    show({ from: m.from, to: m.to });
    retour(m.captured ? 'capture' : 'move');
    return m;
  };
  const reset = () => (fresh(), show(null), board.setMarks([]), board.setArrows([]), board.setInteractive(true));
  const hit = () => {
    streak++;
    badge.textContent = `x${streak}`;
    badge.style.setProperty('--grow', Math.min(1.8, 1 + streak * 0.08));
    badge.classList.toggle('paliers', [5, 10, 20].includes(streak));
    badge.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if ([5, 10, 20].includes(streak)) (retour('win'), confettis());
  };

  const buttons = [
    ['Coup', () => (reset(), play('Bxf7+'), void 0)],
    ['Capture', () => (reset(), play('Nxe5'))],
    ['Échec', () => (reset(), play('Bxf7+'), retour('check'))],
    ['Coup juste', () => (reset(), board.setMarks([{ square: 'f7', kind: 'good' }]), hit())],
    ['Coup faux', () => (reset(), board.setMarks([{ square: 'e5', kind: 'bad' }]), (streak = 0), (badge.textContent = ''))],
    ['Flèche', () => (reset(), board.setArrows([{ from: 'c4', to: 'f7', color: 'green' }]))],
    ['Victoire', () => (retour('win'), confettis())],
    ['Roque', () => (reset(), play('O-O'))],
    ['Promotion', () => (game.load('8/P6k/8/8/8/8/8/K7 w - - 0 1'), show(null), board.setInteractive(true))],
    ['Série +1', hit],
  ];
  const stats = h('p.muted.small');
  const bench = h('button.btn.primary', {
    onclick: async () => {
      // 50 coups d'affilée (le Cavalier va et vient) ; on note la durée de chaque image.
      fresh();
      game.load('4k3/8/8/8/8/8/8/N3K3 w - - 0 1');
      show(null);
      const frames = [];
      let last = performance.now();
      let run = true;
      const tick = (t) => (frames.push(t - last), (last = t), run && requestAnimationFrame(tick));
      requestAnimationFrame(tick);
      const moves = ['Nb3', 'Kd8', 'Na1', 'Ke8'];
      for (let i = 0; i < 50; i++) {
        const m = game.move(moves[i % 4]);
        show({ from: m.from, to: m.to });
        await new Promise((r) => setTimeout(r, 120));
      }
      run = false;
      const f = frames.slice(2);
      const long = f.filter((x) => x > 16.7 * 1.5).length;
      stats.textContent = `50 coups : image moyenne ${(f.reduce((a, b) => a + b, 0) / f.length).toFixed(1)} ms, la plus longue ${Math.max(...f).toFixed(1)} ms, ${long} image(s) au-delà de 25 ms.`;
      window.__fps = { moyenne: f.reduce((a, b) => a + b, 0) / f.length, max: Math.max(...f), longues: long };
    },
  }, 'Mesurer 50 coups');
  view.append(
    h('a.back', { href: '#/parametres' }, '‹ Paramètres'),
    h('header.page-head', h('h1', 'Labo de l’échiquier'), h('p.muted', `Vitesse : ${getReglages().vitesse}. Sons : ${getReglages().sons ? 'oui' : 'non'}.`)),
    host,
    badge,
    status,
    h('div.row', ...buttons.map(([label, fn]) => h('button.btn.small', { onclick: fn }, label))),
    h('div.row', bench),
    stats,
  );
  board.setInteractive(true);
}
