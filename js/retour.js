// Retours sensoriels : sons courts (synthétisés, aucun fichier), vibrations légères, confettis.
// Tout respecte les réglages (js/reglages.js) et « mouvement réduit ».

import { getReglages, mouvementReduit } from './reglages.js';

let ctx = null;
const unlock = () => {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    /* pas de son possible */
  }
};
// iOS : le son ne démarre qu'après un premier geste de l'utilisateur.
addEventListener('pointerdown', unlock, { passive: true });

// Notes : [fréquence Hz, début s, durée s, volume]
const SONS = {
  move: [[300, 0, 0.05, 0.1]],
  capture: [[220, 0, 0.04, 0.14], [150, 0.03, 0.07, 0.12]],
  check: [[520, 0, 0.07, 0.1], [520, 0.09, 0.07, 0.1]],
  good: [[523, 0, 0.08, 0.1], [784, 0.07, 0.12, 0.1]],
  bad: [[200, 0, 0.1, 0.12], [150, 0.09, 0.16, 0.12]],
  win: [[523, 0, 0.1, 0.1], [659, 0.1, 0.1, 0.1], [784, 0.2, 0.1, 0.1], [1047, 0.3, 0.25, 0.1]],
  pop: [[880, 0, 0.05, 0.08]],
};
const VIBRATIONS = { move: [8], capture: [12], good: [10], bad: [30, 40, 30], win: [90], check: [15] };

export function son(kind) {
  if (!getReglages().sons || !ctx || ctx.state !== 'running') return;
  for (const [f, t, d, v] of SONS[kind] ?? []) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    const t0 = ctx.currentTime + t;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + d + 0.02);
  }
}

export function vibre(kind) {
  if (getReglages().vibrations && VIBRATIONS[kind]) navigator.vibrate?.(VIBRATIONS[kind]);
}

/** Son + vibration pour un événement. */
export function retour(kind) {
  son(kind);
  vibre(kind);
}

/** Confettis dorés courts, au-dessus de tout (si « Célébrations » est activé). */
export function confettis(host = document.body) {
  if (!getReglages().celebrations || mouvementReduit()) return;
  const layer = document.createElement('div');
  layer.className = 'confettis';
  const colors = ['#f2c94c', '#81b64c', '#ffffff', '#f08a3c'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i');
    p.style.background = colors[i % colors.length];
    p.style.left = `${40 + Math.random() * 20}%`;
    layer.append(p);
    p.animate(
      [
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${(Math.random() - 0.5) * 320}px, ${160 + Math.random() * 220}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
    );
  }
  host.append(layer);
  setTimeout(() => layer.remove(), 1600);
}
