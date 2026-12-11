// Bibliothèque des ouvertures : recherche, filtres, avancement de chacune.

import { h, progressBar } from '../dom.js';
import { allLines, loadIndex, loadOpening } from '../openings.js';
import { pieceSvg } from '../pieces.js';
import { getState } from '../storage.js';

const FILTERS = [
  ['toutes', 'Toutes'],
  ['meilleures', 'Les mieux notées'],
  ['blancs', 'Blancs'],
  ['noirs', 'Noirs'],
  ['a-apprendre', 'À apprendre'],
  ['terminees', 'Terminées'],
];

let filter = 'toutes';
let query = '';

/** Avancement d'une ouverture : lignes vues / total. */
export async function progressOf(entry) {
  if (entry.statut !== 'pret') return { vues: 0, total: 0 };
  const o = await loadOpening(entry.id);
  const lines = o ? allLines(o) : [];
  const mine = getState().ouvertures[entry.id]?.lignes ?? {};
  return { vues: lines.filter((l) => mine[l.id]?.vue).length, total: lines.length };
}

/** Note sur 5 en étoiles, lisible aussi par un lecteur d'écran. */
export const stars = (n) =>
  h('span.stars', { 'aria-label': `Note : ${n} sur 5`, title: `${n} sur 5` }, '★'.repeat(n), h('span.off', '★'.repeat(5 - n)));

const normalize = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export async function render(view) {
  const index = await loadIndex();
  const progress = new Map(await Promise.all(index.map(async (e) => [e.id, await progressOf(e)])));

  const list = h('div.list');
  const chips = h('div.chips', { role: 'group', 'aria-label': 'Filtres' });
  const search = h('input.input.search', { type: 'search', placeholder: 'Chercher une ouverture', value: query, 'aria-label': 'Chercher' });

  const fill = () => {
    chips.replaceChildren(
      ...FILTERS.map(([id, label]) =>
        h('button.chip', { class: filter === id ? 'on' : '', 'aria-pressed': filter === id, onclick: () => ((filter = id), fill()) }, label),
      ),
    );
    const q = normalize(query);
    const shown = index.filter((e) => {
      const p = progress.get(e.id);
      const finished = p.total > 0 && p.vues === p.total;
      if (q && !normalize(`${e.nom} ${e.description}`).includes(q)) return false;
      if (filter === 'blancs' || filter === 'noirs') return e.couleur === filter;
      if (filter === 'a-apprendre') return !finished;
      if (filter === 'terminees') return finished;
      if (filter === 'meilleures') return e.note >= 4;
      return true;
    });
    if (filter === 'meilleures') shown.sort((a, b) => b.note - a.note);
    list.replaceChildren(...(shown.length ? shown.map((e) => card(e, progress.get(e.id))) : [h('p.muted.empty', 'Aucune ouverture ne correspond.')]));
  };
  search.oninput = () => {
    query = search.value;
    fill();
  };

  view.append(h('header.page-head', h('h1', 'Ouvertures'), h('p.muted', '8 avec les Blancs, 7 avec les Noirs.')), search, chips, list);
  fill();
}

function card(e, p) {
  const ready = e.statut === 'pret';
  const color = e.couleur === 'blancs' ? 'w' : 'b';
  return h(
    'a.opening-card',
    { href: `#/ouverture/${e.id}` },
    h('span.opening-icon', { html: pieceSvg(color, 'k', 40) }),
    h(
      'span.opening-body',
      h('span.opening-title', h('b', e.nom), h('span.pill', { class: e.couleur }, e.couleur === 'blancs' ? 'Blancs' : 'Noirs')),
      e.note ? stars(e.note) : null,
      h('span.muted.small', e.description),
      ready
        ? h('span.opening-progress', progressBar(p.total ? p.vues / p.total : 0), h('small.muted', `${p.vues}/${p.total} lignes`))
        : h('small.soon', `Bientôt — vague ${e.vague}`),
    ),
  );
}
