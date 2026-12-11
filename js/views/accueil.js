// Accueil : mon Elo, la route vers 2000, la série de jours, le programme du jour, les stats.

import { getStore } from '../cartes.js';
import { h, progressBar } from '../dom.js';
import { loadCards } from '../positions.js';
import { isIos, isStandalone } from '../pwa.js';
import { stats } from '../pratique.js';
import { openingsForAll } from './pratique.js';
import { currentStreak, getState, today, update } from '../storage.js';

const GOAL = 2000;

export function lignesApprises(s = getState()) {
  let n = 0;
  for (const o of Object.values(s.ouvertures)) for (const l of Object.values(o.lignes ?? {})) if (l.vue) n++;
  return n;
}

export function revisionsDues(s = getState(), now = Date.now()) {
  let n = 0;
  for (const o of Object.values(s.ouvertures)) for (const l of Object.values(o.lignes ?? {})) if (l.vue && l.due <= now) n++;
  return n;
}

/** L'ouverture qui a le plus de lignes à réviser maintenant (ou null). */
export function ouvertureARevoir(s = getState(), now = Date.now()) {
  let best = null;
  let max = 0;
  for (const [id, o] of Object.entries(s.ouvertures)) {
    const n = Object.values(o.lignes ?? {}).filter((l) => l.vue && l.due <= now).length;
    if (n > max) [best, max] = [id, n];
  }
  return best;
}

/** La dernière ouverture commencée, pour y apprendre la ligne suivante. */
const ouvertureEnCours = (s = getState()) => Object.keys(s.ouvertures).at(-1) ?? null;

function eloCard() {
  const s = getState();
  const span = Math.max(1, GOAL - s.eloDepart);
  const done = (s.elo - s.eloDepart) / span;
  const card = h('section.card.elo-card');
  const fill = () => {
    card.replaceChildren(
      h('div.elo-row', h('div', h('div.muted', 'Mon Elo'), h('div.elo', String(s.elo))), h('button.btn.small', { onclick: edit }, 'Modifier')),
      progressBar(done, 'Progression vers 2000'),
      h(
        'div.elo-legend',
        h('span', String(s.eloDepart)),
        h('span.muted', s.elo >= GOAL ? 'Objectif atteint !' : `encore ${GOAL - s.elo} points`),
        h('span', String(GOAL)),
      ),
    );
  };
  const edit = () => {
    const input = h('input.input', { type: 'number', inputmode: 'numeric', min: 100, max: 3500, value: s.elo, 'aria-label': 'Mon Elo' });
    const ok = h(
      'button.btn.primary',
      {
        onclick: () => {
          const v = Math.round(Number(input.value));
          if (v >= 100 && v <= 3500) update((st) => (st.elo = v));
          fill();
        },
      },
      'Valider',
    );
    card.replaceChildren(h('div.muted', 'Mon Elo actuel (rapide)'), h('div.row', input, ok));
    input.focus();
  };
  fill();
  return card;
}

export function render(view) {
  const s = getState();
  const j = s.jours[today()] ?? { problemes: 0, lignes: 0, revisions: 0 };
  const dues = revisionsDues();
  const streak = currentStreak();

  const task = (label, detail, done, href) =>
    h('a.task', { href, class: done ? 'done' : '' }, h('span.check', { 'aria-hidden': 'true' }, done ? '✓' : ''), h('span.task-text', h('b', label), h('small.muted', detail)));

  const total = s.tactique.resolus + s.tactique.rates;
  view.append(
    h('header.page-head', h('h1', 'Route des 2000'), h('p.muted', 'Un peu chaque jour, et la route avance.')),
    installCard(),
    eloCard(),
    h(
      'section.card.streak',
      h('div.streak-num', String(streak)),
      h('div', h('b', streak > 1 ? 'jours d’affilée' : 'jour d’affilée'), h('div.muted', streak ? 'Continue demain pour garder ta série.' : 'Entraîne-toi aujourd’hui pour lancer ta série.')),
    ),
    practiceCard(),
    h(
      'section.card',
      h('h2', 'Programme du jour'),
      task(
        'Révisions d’ouverture',
        dues ? `${dues} ligne(s) à revoir` : 'Rien à revoir pour l’instant',
        dues === 0 && j.revisions > 0,
        ouvertureARevoir() ? `#/ouverture/${ouvertureARevoir()}/reviser` : '#/ouvertures',
      ),
      task('10 problèmes de tactique', `${Math.min(j.problemes, 10)} / 10`, j.problemes >= 10, '#/tactique'),
      task('1 ligne nouvelle', `${Math.min(j.lignes, 1)} / 1`, j.lignes >= 1, ouvertureEnCours() ? `#/ouverture/${ouvertureEnCours()}/apprendre` : '#/ouvertures'),
    ),
    h(
      'section.card',
      h('h2', 'Statistiques'),
      h(
        'div.stats',
        stat(total ? `${Math.round((100 * s.tactique.resolus) / total)} %` : '—', 'taux de réussite'),
        stat(String(s.tactique.resolus), 'problèmes résolus'),
        stat(String(lignesApprises()), 'lignes apprises'),
      ),
    ),
  );
}

/** Carte discrète, une seule : comment installer l'appli (si on est dans Safari, pas en plein écran). */
function installCard() {
  if (!isIos() || isStandalone() || getState().aideInstallMasquee) return null;
  const phone =
    '<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><rect x="16" y="4" width="32" height="56" rx="7" fill="none" stroke="#bdbbb8" stroke-width="3"/><path d="M32 40 V18 M24 25 L32 17 L40 25" fill="none" stroke="#81b64c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="23" y="38" width="18" height="14" rx="3" fill="none" stroke="#81b64c" stroke-width="3"/></svg>';
  const card = h(
    'section.card.install',
    h('span', { html: phone }),
    h('div', h('b', 'Installe l’application sur ton iPhone'), h('p.muted.small', 'Touche Partager, puis « Sur l’écran d’accueil ».'), h('button.btn.small', { onclick: () => (update((s) => (s.aideInstallMasquee = true)), card.remove()) }, 'Ne plus afficher')),
  );
  return card;
}

/** Bouton « Pratiquer tout » avec le nombre de positions à réviser aujourd'hui. */
function practiceCard() {
  const count = h('span.muted', 'Je compte tes positions…');
  const card = h('section.card.pr-home', h('h2', 'Pratiquer'), count, h('div.row', h('a.btn.primary', { href: '#/pratiquer' }, 'Pratiquer tout')));
  Promise.all([getStore(), openingsForAll().then(loadCards)])
    .then(([store, cards]) => {
      const s = stats(cards, store);
      count.textContent = s.aujourdhui ? `${s.aujourdhui} position${s.aujourdhui > 1 ? 's' : ''} à réviser aujourd’hui (${s.dues} due${s.dues > 1 ? 's' : ''}, ${Math.max(0, s.aujourdhui - s.dues)} nouvelle${s.aujourdhui - s.dues > 1 ? 's' : ''}).` : 'Tout est à jour pour aujourd’hui.';
    })
    .catch(() => (count.textContent = 'Séances rapides sur toutes tes ouvertures.'));
  return card;
}

const stat = (value, label) => h('div.stat', h('div.stat-value', value), h('div.muted', label));
