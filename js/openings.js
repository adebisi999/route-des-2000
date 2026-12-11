// Données des ouvertures : chargement (navigateur) et vérification (navigateur et tests).
//
// Format d'un fichier data/openings/<id>.json :
// {
//   "id", "nom", "couleur": "blancs" | "noirs", "description",
//   "chapitres": [{
//     "id", "nom", "description",
//     "lignes": [{
//       "id", "nom",
//       "coups": [{ "san": "e4", "explication": "…" }, …],   // depuis la position de départ
//       "ensuite": { "placement": "…", "plan": "…", "piege": "…" },
//       "aVerifier": "…"   // facultatif : point de théorie à vérifier sur Lichess
//     }]
//   }]
// }

import { Chess } from './vendor/chess.js';

export const LIMITS = {
  lignesParChapitre: [8, 12],
  // « jusqu'au coup 10 à 14 » : du 10e coup des Blancs (19 demi-coups) au 14e des Noirs (28).
  demiCoups: [19, 28],
};

/**
 * Vérifie une ouverture. Renvoie la liste des erreurs (vide si tout va bien).
 * Chaque coup est rejoué avec chess.js en mode strict : le moindre coup faux est signalé.
 */
export function validateOpening(o) {
  const errors = [];
  const err = (where, msg) => errors.push(`${o.id ?? '?'} › ${where} : ${msg}`);
  for (const k of ['id', 'nom', 'couleur', 'description']) if (!o[k]) err('ouverture', `champ « ${k} » manquant`);
  if (!['blancs', 'noirs'].includes(o.couleur)) err('ouverture', 'couleur doit être « blancs » ou « noirs »');
  if (!Array.isArray(o.chapitres) || !o.chapitres.length) err('ouverture', 'aucun chapitre');

  const lineIds = new Set();
  const sequences = new Set();
  // Répertoire cohérent : dans une même position, mon coup est toujours le même.
  const myColor = o.couleur === 'noirs' ? 'b' : 'w';
  const myMoves = new Map();
  for (const ch of o.chapitres ?? []) {
    const cw = `chapitre ${ch.id}`;
    if (!ch.id || !ch.nom) err(cw, 'id ou nom manquant');
    const n = ch.lignes?.length ?? 0;
    if (n < LIMITS.lignesParChapitre[0] || n > LIMITS.lignesParChapitre[1])
      err(cw, `${n} lignes (attendu ${LIMITS.lignesParChapitre.join(' à ')})`);

    for (const line of ch.lignes ?? []) {
      const lw = `${cw} › ligne ${line.id}`;
      if (!line.id || !line.nom) err(lw, 'id ou nom manquant');
      if (lineIds.has(line.id)) err(lw, 'id en double');
      lineIds.add(line.id);

      const coups = line.coups ?? [];
      if (coups.length < LIMITS.demiCoups[0] || coups.length > LIMITS.demiCoups[1])
        err(lw, `${coups.length} demi-coups (attendu ${LIMITS.demiCoups.join(' à ')})`);

      const game = new Chess();
      for (let i = 0; i < coups.length; i++) {
        const c = coups[i];
        const pos = game.fen().split(' ').slice(0, 4).join(' ');
        let played;
        try {
          played = game.move(c.san, { strict: true });
        } catch {
          err(lw, `coup ${i + 1} « ${c.san} » illégal ou mal écrit (position : ${game.fen()})`);
          break;
        }
        // chess.js accepte « Bb5+ » même sans échec : on exige l'écriture exacte du moteur.
        if (played.san !== c.san) {
          err(lw, `coup ${i + 1} écrit « ${c.san} », le moteur écrit « ${played.san} »`);
          break;
        }
        if (played.color === myColor) {
          const prev = myMoves.get(pos);
          if (prev && prev.san !== played.san)
            err(lw, `coup ${i + 1} « ${played.san} » : dans la même position, la ligne ${prev.line} joue « ${prev.san} »`);
          else if (!prev) myMoves.set(pos, { san: played.san, line: line.id });
        }
        if (!c.explication || c.explication.trim().length < 15) err(lw, `coup ${i + 1} « ${c.san} » sans vraie explication`);
      }
      const seq = coups.map((c) => c.san).join(' ');
      if (sequences.has(seq)) err(lw, 'même suite de coups qu’une autre ligne');
      sequences.add(seq);

      // Avec les Noirs contre 1.e4, on joue toujours 1…e5.
      if (o.couleur === 'noirs' && coups[0]?.san === 'e4' && coups[1]?.san !== 'e5') err(lw, 'contre 1.e4 on joue 1…e5');

      const e = line.ensuite ?? {};
      for (const k of ['placement', 'plan', 'piege']) if (!e[k]) err(lw, `« Que faire ensuite » : « ${k} » manquant`);
    }
  }
  return errors;
}

/** Toutes les lignes d'une ouverture, à plat, avec leur chapitre. */
export function allLines(o) {
  return (o.chapitres ?? []).flatMap((ch) => ch.lignes.map((l) => ({ ...l, chapitre: ch })));
}

// ----- Navigateur -----

let indexCache;
const fileCache = new Map();

export async function loadIndex() {
  indexCache ??= fetch('data/openings/index.json').then((r) => r.json()).then((d) => d.ouvertures);
  return indexCache;
}

export async function loadOpening(id) {
  if (!fileCache.has(id)) fileCache.set(id, fetch(`data/openings/${id}.json`).then((r) => (r.ok ? r.json() : null)));
  return fileCache.get(id);
}
