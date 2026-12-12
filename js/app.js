// Point d'entrée : un « routeur » qui affiche la bonne page selon l'adresse (#/…),
// et la barre d'onglets en bas de l'écran.

import { h } from './dom.js';
import { startPwa } from './pwa.js';
import { applyReglages } from './reglages.js';
import { currentStreak, getState, restoreFromMirror } from './storage.js';
import * as accueil from './views/accueil.js';
import * as bibliotheque from './views/bibliotheque.js';
import * as classement from './views/classement.js';
import * as entrainement from './views/entrainement.js';
import * as essai from './views/essai.js';
import * as labo from './views/labo.js';
import * as ouverture from './views/ouverture.js';
import * as parties from './views/parties.js';
import * as pratique from './views/pratique.js';
import * as profil from './views/profil.js';
import * as tactique from './views/tactique.js';

// Adresse → page. « :id » est une partie variable de l'adresse.
const ROUTES = [
  ['accueil', accueil],
  ['bibliotheque', bibliotheque],
  ['ouvertures', bibliotheque],
  ['parties', parties],
  ['classement', classement],
  ['parametres', profil],
  ['labo-echiquier', labo],
  ['ouverture/:id', ouverture],
  ['ouverture/:id/pratiquer', pratique],
  ['ouverture/:id/:mode', entrainement],
  ['ouverture/:id/:mode/:ligne', entrainement],
  ['pratiquer', pratique],
  ['tactique', tactique],
  ['profil', profil],
  ['essai', essai],
];

const TABS = [
  ['accueil', 'Accueil', 'M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z'],
  ['bibliotheque', 'Bibliothèque', 'M5 4 H17 A2 2 0 0 1 19 6 V20 H7 A2 2 0 0 1 5 18 Z M7 16 H19'],
  ['parties', 'Parties', 'M6 3 V21 M6 4 H18 L15 8.5 L18 13 H6'],
  ['classement', 'Classement', 'M4 20 V13 H9 V20 Z M9.500 20 V5 H14.500 V20 Z M15 20 V9 H20 V20 Z'],
  ['parametres', 'Paramètres', 'M4 7 H20 M4 12 H20 M4 17 H20 M9 4.500 V9.500 M15 9.500 V14.500 M8 14.500 V19.500'],
];
// Quelle icône est allumée selon l'adresse (les anciennes adresses restent valables).
const TAB_OF = { ouverture: 'bibliotheque', ouvertures: 'bibliotheque', tactique: 'accueil', pratiquer: 'accueil', profil: 'parametres', 'labo-echiquier': 'parametres', essai: 'parametres' };

applyReglages(); // thème, plateau, pièces
const view = document.getElementById('view');
const tabbar = document.getElementById('tabbar');
const topbar = document.getElementById('topbar');

// Logo : une route qui monte vers un sommet (dessin propre au projet).
const LOGO = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#81b64c"/><path d="M8 26 L14 12 H18 L24 26 Z" fill="#262421"/><path d="M16 12 V26" stroke="#81b64c" stroke-width="2" stroke-dasharray="3 3"/><path d="M16 3 L18 7 H14 Z" fill="#fff"/></svg>';
const FLAME = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2 C13 6 18 8 18 14 A6 6 0 0 1 6 14 C6 11 8 9.500 9 8 C9.500 9.500 10.500 10 11 10 C11 7 10.500 4.500 12 2 Z" fill="currentColor"/></svg>';

/** Barre du haut : logo, série de jours, avatar (initiales modifiables dans le Profil). */
function drawTopbar() {
  const n = currentStreak();
  const ini = (getState().initiales || 'K').slice(0, 2);
  topbar.replaceChildren(
    h(
      'div.topbar-in',
      h('a.logo', { href: '#/accueil', 'aria-label': 'Route des 2000, accueil' }, h('span', { html: LOGO }), h('span', 'Route des 2000')),
      h('a.streak-pill' + (n ? '' : '.off'), { href: '#/accueil', 'aria-label': `Série : ${n} jour${n > 1 ? 's' : ''}` }, h('span', { html: FLAME }), h('span', String(n))),
      h('a.avatar', { href: '#/profil', 'aria-label': 'Mon profil' }, ini),
    ),
  );
}
let cleanup = null;

function match(path) {
  const parts = path.split('/');
  for (const [pattern, mod] of ROUTES) {
    const p = pattern.split('/');
    if (p.length !== parts.length) continue;
    const params = {};
    if (p.every((seg, i) => (seg.startsWith(':') ? ((params[seg.slice(1)] = decodeURIComponent(parts[i])), true) : seg === parts[i])))
      return { mod, params };
  }
  return null;
}

export function navigate(path) {
  location.hash = '#/' + path;
}

async function show() {
  const path = location.hash.replace(/^#\/?/, '') || 'accueil';
  const found = match(path) ?? match('accueil');
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  view.replaceChildren();
  window.scrollTo(0, 0);
  const top = path.split('/')[0];
  for (const b of tabbar.querySelectorAll('a')) b.classList.toggle('on', b.dataset.tab === (TAB_OF[top] ?? top));
  drawTopbar();
  cleanup = await found.mod.render(view, found.params);
}

tabbar.append(
  ...TABS.map(([id, label, d]) =>
    h(
      'a',
      { href: `#/${id}`, 'data-tab': id },
      h('span', { html: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}"/></svg>` }),
      h('span.tab-label', label),
    ),
  ),
);

window.addEventListener('hashchange', show);
await restoreFromMirror(); // progression perdue dans localStorage ? on la reprend dans la copie IndexedDB
show();

// Hors connexion : le service worker garde une copie de tous les fichiers (voir pwa.js).
startPwa();
