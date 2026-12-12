// Classement : mes records et mon Elo (rien n'est partagé en ligne).

import { getStore } from '../cartes.js';
import { h, progressBar } from '../dom.js';
import { currentStreak, getState } from '../storage.js';

const stat = (value, label) => h('div.stat', h('div.stat-value', value), h('div.muted', label));

export async function render(view) {
  const s = getState();
  const store = await getStore();
  const t = s.tactique;
  const total = t.resolus + t.rates;
  const seances = store.meta.seances.filter((x) => !x.quittee && x.total);
  const meilleure = seances.reduce((m, x) => (x.bons / x.total > (m?.bons ?? 0) / (m?.total ?? 1) ? x : m), null);
  const GOAL = 2000;
  view.append(
    h('header.page-head', h('h1', 'Classement'), h('p.muted', 'Tes records. Rien n’est envoyé en ligne.')),
    h(
      'section.card',
      h('h2', 'Mon Elo'),
      h('div.elo-row', h('div.elo', String(s.elo)), h('div.muted', `départ ${s.eloDepart}`)),
      progressBar(Math.max(0, (s.elo - s.eloDepart) / Math.max(1, GOAL - s.eloDepart)), 'Progression vers 2000'),
      h('p.muted.small', s.elo >= GOAL ? 'Objectif atteint !' : `Encore ${GOAL - s.elo} points pour 2000.`),
    ),
    h(
      'section.card',
      h('h2', 'Mes séries'),
      h('div.stats', stat(String(currentStreak()), 'série en cours (jours)'), stat(String(s.serie.record ?? s.serie.jours), 'record (jours)'), stat(String(Object.keys(s.jours).length), 'jours d’entraînement')),
    ),
    h(
      'section.card',
      h('h2', 'Tactique'),
      h('div.stats', stat(String(t.niveau), 'niveau'), stat(String(t.resolus), 'résolus'), stat(total ? `${Math.round((100 * t.resolus) / total)} %` : '—', 'réussite')),
    ),
    h(
      'section.card',
      h('h2', 'Pratiquer'),
      h(
        'div.stats',
        stat(String(seances.length), 'séances terminées'),
        stat(meilleure ? `${meilleure.bons}/${meilleure.total}` : '—', 'meilleur score'),
        stat(String([...store.cards.values()].filter((c) => c.fsrs.state === 2 && c.fsrs.scheduled_days >= 21).length), 'positions maîtrisées'),
      ),
    ),
  );
}
