// Page d'une ouverture : présentation, note sur 5, les trois modes (Apprendre, Réviser,
// Pratiquer) et la liste des chapitres ; chaque ligne s'ouvre en mode Apprendre.

import { Board } from '../board.js';
import { getStore } from '../cartes.js';
import { h } from '../dom.js';
import { loadCards } from '../positions.js';
import { stats } from '../pratique.js';
import { moveFr, moveNumber } from '../francais.js';
import { stars } from './bibliotheque.js';
import { allLines, loadIndex, loadOpening } from '../openings.js';
import { getState } from '../storage.js';
import { Chess } from '../vendor/chess.js';

export async function render(view, { id }) {
  const entry = (await loadIndex()).find((e) => e.id === id);
  if (!entry) {
    view.append(h('p', 'Ouverture introuvable.'), h('a.btn', { href: '#/ouvertures' }, 'Retour à la bibliothèque'));
    return;
  }
  const data = entry.statut === 'pret' ? await loadOpening(id) : null;
  const orientation = entry.couleur === 'blancs' ? 'white' : 'black';

  view.append(
    h('a.back', { href: '#/ouvertures' }, '‹ Ouvertures'),
    h('header.page-head', h('h1', entry.nom), h('p.muted', entry.description)),
    entry.note ? h('p.card.rating', stars(entry.note), ' ', h('span', entry.pourquoi)) : null,
  );

  // Aperçu : la position après les premiers coups de la première ligne (s'il y en a une).
  const host = h('div.board-host');
  view.append(host);
  const board = new Board(host, { orientation });
  const game = new Chess();
  const first = data ? allLines(data)[0] : null;
  for (const c of first?.coups.slice(0, 5) ?? []) game.move(c.san);
  board.setPosition(game.fen());

  const mode = (label, hint, href) =>
    h('a.mode', { href: data ? href : undefined, class: data ? '' : 'disabled', 'aria-disabled': !data }, h('b', label), h('small', hint));
  view.append(
    h(
      'div.modes',
      mode('Apprendre', 'coup par coup, expliqué', `#/ouverture/${id}/apprendre`),
      mode('Réviser', 'les lignes à revoir', `#/ouverture/${id}/reviser`),
      mode('Pratiquer', 'rapide, sur l’échiquier', `#/ouverture/${id}/pratiquer`),
    ),
  );

  if (data) {
    // Positions de l'entraînement rapide : maîtrisées, dues, nouvelles.
    const info = h('p.muted.small.pr-info', 'Positions…');
    view.append(info);
    Promise.all([getStore(), loadCards([id])]).then(([store, cards]) => {
      const s = stats(cards, store);
      info.textContent = `${s.total} positions · ${s.maitrisees} maîtrisée${s.maitrisees > 1 ? 's' : ''} · ${s.dues} due${s.dues > 1 ? 's' : ''} · ${s.neuves} nouvelle${s.neuves > 1 ? 's' : ''}`;
    });
  }

  if (!data) {
    view.append(h('p.card.muted', `Cette ouverture arrive avec la vague ${entry.vague}. Les trois modes seront alors disponibles.`));
    return;
  }

  const mine = getState().ouvertures[id]?.lignes ?? {};
  view.append(h('h2', 'Chapitres'));
  for (const ch of data.chapitres) {
    const vues = ch.lignes.filter((l) => mine[l.id]?.vue).length;
    view.append(
      h(
        'details.card.chapter',
        h('summary', h('b', ch.nom), h('small.muted', ` ${vues}/${ch.lignes.length} lignes`)),
        ch.description ? h('p.muted', ch.description) : null,
        h(
          'ul.lines',
          ...ch.lignes.map((l) =>
            h(
              'li',
              { class: mine[l.id]?.vue ? 'seen' : '' },
              h('a', { href: `#/ouverture/${id}/apprendre/${l.id}` }, l.nom, h('span.line-sub', resume(l, ch))),
            ),
          ),
        ),
      ),
    );
  }
}

/**
 * Les coups qui distinguent la ligne des autres lignes du chapitre, en toutes lettres :
 * « 5… Cavalier en d5, 6. Pion en c4 ».
 */
function resume(line, chapter) {
  const sans = line.coups.map((c) => c.san);
  let split = 0;
  for (const other of chapter.lignes) {
    if (other === line) continue;
    let k = 0;
    while (k < sans.length && other.coups[k]?.san === sans[k]) k++;
    split = Math.max(split, k);
  }
  const g = new Chess();
  const out = [];
  sans.forEach((san, i) => {
    const m = g.move(san);
    if (i >= Math.max(0, split - 1) && out.length < 3) out.push(`${moveNumber(i)} ${moveFr(m)}`);
  });
  return out.join(', ');
}
