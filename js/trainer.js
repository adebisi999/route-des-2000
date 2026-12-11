// Logique des trois modes d'entraînement, sans affichage (testée par node --test).
//
// Répétition espacée (boîtes de Leitner) : chaque ligne apprise est dans une « boîte ».
// Ligne réussie sans faute → boîte suivante, on la revoit plus tard.
// Une erreur → retour en boîte 1, la ligne revient très vite.

const DAY = 24 * 60 * 60 * 1000;
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60]; // en jours, par boîte
export const RETRY_DELAY = 10 * 60 * 1000; // une ligne ratée revient dans 10 minutes

/** Fiche d'une ligne dans la progression. */
export function lineRecord(state, openingId, lineId) {
  const o = (state.ouvertures[openingId] ??= { lignes: {} });
  o.lignes ??= {};
  return (o.lignes[lineId] ??= { vue: false, boite: 0, due: 0, essais: 0, reussis: 0 });
}

/** Ligne apprise en mode Apprendre : première révision demain. */
export function markLearned(rec, now = Date.now()) {
  if (!rec.vue) {
    rec.vue = true;
    rec.boite = 1;
    rec.due = now + INTERVALS[1] * DAY;
  }
  return rec;
}

/** Résultat d'une révision (ou d'une pratique) : ok = aucune faute. */
export function scheduleLine(rec, ok, now = Date.now()) {
  rec.vue = true;
  rec.essais = (rec.essais ?? 0) + 1;
  if (ok) {
    rec.reussis = (rec.reussis ?? 0) + 1;
    rec.boite = Math.min((rec.boite ?? 0) + 1, INTERVALS.length - 1);
    rec.due = now + INTERVALS[rec.boite] * DAY;
  } else {
    rec.boite = 1;
    rec.due = now + RETRY_DELAY;
  }
  return rec;
}

const lineList = (opening) => opening.chapitres.flatMap((ch) => ch.lignes.map((l) => ({ ...l, chapitre: ch.id })));

/** Lignes à réviser maintenant, la plus en retard d'abord. */
export function dueLines(opening, state, now = Date.now()) {
  const recs = state.ouvertures[opening.id]?.lignes ?? {};
  return lineList(opening)
    .filter((l) => recs[l.id]?.vue && recs[l.id].due <= now)
    .sort((a, b) => recs[a.id].due - recs[b.id].due);
}

/** Prochaine ligne à apprendre (dans l'ordre des chapitres), ou null. */
export function nextNewLine(opening, state) {
  const recs = state.ouvertures[opening.id]?.lignes ?? {};
  return lineList(opening).find((l) => !recs[l.id]?.vue) ?? null;
}

export function seenLines(opening, state) {
  const recs = state.ouvertures[opening.id]?.lignes ?? {};
  return lineList(opening).filter((l) => recs[l.id]?.vue);
}

export const findLine = (opening, lineId) => lineList(opening).find((l) => l.id === lineId) ?? null;

/**
 * Une partie d'entraînement contre les lignes connues.
 * L'adversaire choisit au hasard parmi toutes les lignes qui commencent comme la partie :
 * ses réponses changent d'une fois à l'autre. Mon coup attendu est le même dans toutes
 * ces lignes (le répertoire est cohérent, c'est vérifié à la fabrication).
 */
export class Drill {
  /**
   * @param {Array} lines    lignes possibles (avec .coups)
   * @param {'w'|'b'} myColor
   * @param {() => number} rng
   */
  constructor(lines, myColor, rng = Math.random) {
    if (!lines.length) throw new Error('Aucune ligne pour s’entraîner.');
    this.all = lines;
    this.myColor = myColor;
    this.rng = rng;
    this.played = []; // SAN joués
    this.current = lines[Math.floor(rng() * lines.length)];
    this.errors = 0;
    this.good = 0;
  }

  get ply() {
    return this.played.length;
  }

  isMyTurn() {
    return (this.ply % 2 === 0 ? 'w' : 'b') === this.myColor;
  }

  done() {
    return this.ply >= this.current.coups.length;
  }

  candidates() {
    return this.all.filter((l) => l.coups.length > this.ply && this.played.every((s, i) => l.coups[i].san === s));
  }

  /** Le coup attendu (et son explication) à ce demi-coup, dans la ligne en cours. */
  expected() {
    return this.current.coups[this.ply];
  }

  /** L'adversaire joue : il choisit une ligne compatible au hasard. Renvoie le coup. */
  opponentMove() {
    const c = this.candidates();
    this.current = c[Math.floor(this.rng() * c.length)];
    const move = this.current.coups[this.ply];
    this.played.push(move.san);
    return move;
  }

  /** J'essaie un coup (SAN du moteur). Renvoie true s'il est juste. */
  tryMine(san) {
    const exp = this.expected();
    if (san === exp.san) {
      this.played.push(san);
      this.good++;
      return true;
    }
    this.errors++;
    return false;
  }

  /** Après une erreur : on joue le bon coup à la place du joueur. */
  playExpected() {
    const exp = this.expected();
    this.played.push(exp.san);
    return exp;
  }
}

/** Note « 9/10 » : coups justes du premier coup sur le nombre de mes coups. */
export function score(drill) {
  const total = drill.good + drill.errors;
  return { bons: drill.good, total };
}
