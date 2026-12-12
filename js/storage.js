// Progression enregistrée dans le navigateur (localStorage), sous une seule clé.
// Export / import : le tout en texte JSON, à copier-coller pour le sauvegarder.

import { miroirLire, miroirSauver } from './miroir.js';

const KEY = 'route-des-2000';
const VERSION = 1;

export function defaultState() {
  return {
    version: VERSION,
    elo: 1000,
    aideInstallMasquee: false, // carte « Installe l'application » fermée pour de bon
    initiales: 'K', // lettres de l'avatar (modifiables dans le Profil)
    eloDepart: 1000,
    serie: { jours: 0, dernier: null }, // série de jours d'entraînement
    jours: {}, // 'AAAA-MM-JJ' → { problemes, lignes, revisions }
    ouvertures: {}, // id → { lignes: { idLigne → { vue, boite, due, essais, reussis } } }
    tactique: { niveau: 1000, resolus: 0, rates: 0, vus: [] },
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    /* stockage indisponible ou abîmé : on repart à zéro */
  }
  return defaultState();
}

export const getState = () => state;

export function save() {
  const text = JSON.stringify(state);
  try {
    localStorage.setItem(KEY, text);
  } catch {
    /* mode privé, quota : on garde au moins l'état en mémoire */
  }
  miroirSauver(text); // copie de secours dans IndexedDB
}

/**
 * Au démarrage : si localStorage a été vidé mais que la copie IndexedDB existe, on la récupère.
 * Renvoie true si la progression a été restaurée.
 */
export async function restoreFromMirror() {
  let has = false;
  try {
    has = localStorage.getItem(KEY) !== null;
  } catch {
    /* illisible : on regarde la copie */
  }
  if (has) return false;
  const text = await miroirLire();
  if (!text) return false;
  try {
    state = { ...defaultState(), ...JSON.parse(text) };
    try {
      localStorage.setItem(KEY, text);
    } catch {
      /* ignoré */
    }
    return true;
  } catch {
    return false;
  }
}

export function update(fn) {
  fn(state);
  save();
}

/** Date du jour en local, au format AAAA-MM-JJ. */
export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Note une activité du jour et met à jour la série de jours consécutifs. */
export function markActivity(kind, n = 1, now = new Date()) {
  update((s) => {
    const day = today(now);
    const j = (s.jours[day] ??= { problemes: 0, lignes: 0, revisions: 0 });
    j[kind] = (j[kind] ?? 0) + n;
    if (s.serie.dernier !== day) {
      const hier = today(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
      s.serie.jours = s.serie.dernier === hier ? s.serie.jours + 1 : 1;
      s.serie.record = Math.max(s.serie.record ?? 0, s.serie.jours);
      s.serie.dernier = day;
    }
  });
}

/** Série affichée : remise à zéro si le dernier jour d'entraînement date d'avant-hier. */
export function currentStreak(now = new Date()) {
  const { jours, dernier } = state.serie;
  const hier = today(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  return dernier === today(now) || dernier === hier ? jours : 0;
}

export function exportJson() {
  return JSON.stringify({ app: 'route-des-2000', ...state });
}

export function importJson(text) {
  const data = JSON.parse(text);
  if (data?.app !== 'route-des-2000') throw new Error('Ce texte ne vient pas de Route des 2000.');
  delete data.app;
  state = { ...defaultState(), ...data };
  save();
}

export function resetAll() {
  state = defaultState();
  save();
}
