// Parties : parties de maîtres et analyse de mes parties (à venir) ; accès aux problèmes de tactique.

import { h } from '../dom.js';

export function render(view) {
  view.append(
    h('header.page-head', h('h1', 'Parties'), h('p.muted', 'Parties de maîtres et analyse de tes parties.')),
    h('section.card', h('h2', 'Bientôt'), h('p', 'Ici viendront 20 parties de maîtres par ouverture, lisibles coup par coup, et l’analyse de tes propres parties avec Stockfish.')),
    h('section.card', h('h2', 'En attendant : la tactique'), h('p.muted', 'Des problèmes de 1000 à 3000 Elo, de 2 à 10 coups.'), h('a.btn.primary', { href: '#/tactique' }, 'Problèmes de tactique')),
  );
}
