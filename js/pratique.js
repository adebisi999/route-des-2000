// Moteur de l'entraînement rapide (sans affichage, testé par node --test).
//
// Choix des positions : algorithme FSRS (ts-fsrs). Les notes sont déduites des coups :
//   coup faux ou « Passer » = Again · juste avec indice = Hard · juste = Good · juste en moins de 3 s = Easy.
// Ordre : positions dues, puis positions ratées (en réapprentissage), puis nouvelles (15 par jour).
// Jamais de position avant son échéance.

import { Rating, State, createEmptyCard, fsrs, generatorParameters } from './vendor/ts-fsrs.js';

export const NEW_PER_DAY = 15;
export const LEECH = 4; // échecs sur une même position avant la mini-leçon
export const EASY_MS = 3000;
export const SESSION = { min: 10, max: 20, defaut: 15 };
const KNOWN_STABILITY = 10; // jours : « bien connue » → on propose des enchaînements

const scheduler = fsrs(generatorParameters({ enable_fuzz: false }));

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---- Fiches (FSRS sérialisé en texte pour IndexedDB / JSON)

const freeze = (c) => ({ ...c, due: new Date(c.due).toISOString(), last_review: c.last_review ? new Date(c.last_review).toISOString() : undefined });
const thaw = (f) => ({ ...f, due: new Date(f.due), last_review: f.last_review ? new Date(f.last_review) : undefined });

export const dueOf = (rec) => new Date(rec.fsrs.due).getTime();

/** Note déduite de la façon dont j'ai joué. */
export function gradeFor({ ok, hint = false, ms = Infinity }) {
  if (!ok) return Rating.Again;
  if (hint) return Rating.Hard;
  return ms < EASY_MS ? Rating.Easy : Rating.Good;
}

/** Enregistre un résultat. Renvoie { lecon } : true si la position vient d'atteindre 4 échecs. */
export function review(store, card, rating, now = new Date()) {
  let rec = store.get(card.id);
  if (!rec) {
    rec = { id: card.id, ouverture: card.ouverture, fsrs: freeze(createEmptyCard(now)), echecs: 0, lecons: 0, essais: 0, reussis: 0 };
    const n = store.meta.nouveaux;
    const jour = dayKey(now);
    if (n.jour !== jour) (n.jour = jour), (n.n = 0);
    n.n++;
    store.saveMeta();
  }
  const { card: next } = scheduler.next(thaw(rec.fsrs), now, rating);
  rec.fsrs = freeze(next);
  rec.essais++;
  let lecon = false;
  if (rating === Rating.Again) {
    rec.echecs++;
    if (rec.echecs >= LEECH) {
      // Mini-leçon, puis la position repart en apprentissage.
      lecon = true;
      rec.lecons++;
      rec.echecs = 0;
      rec.fsrs = freeze({ ...createEmptyCard(now), due: new Date(now.getTime() + 10 * 60 * 1000) });
    }
  } else rec.reussis++;
  store.set(rec);
  return { lecon };
}

export const isDue = (rec, now = new Date()) => dueOf(rec) <= now.getTime();
export const isMastered = (rec) => rec.fsrs.state === State.Review && rec.fsrs.scheduled_days >= 21;
const isKnown = (rec) => rec?.fsrs.state === State.Review && rec.fsrs.stability >= KNOWN_STABILITY;

/** Nouvelles positions encore permises aujourd'hui. */
export function newLeft(store, now = new Date()) {
  const n = store.meta.nouveaux;
  return Math.max(0, NEW_PER_DAY - (n.jour === dayKey(now) ? n.n : 0));
}

/** Chiffres pour l'écran : dues, maîtrisées, nouvelles possibles aujourd'hui, total. */
export function stats(cards, store, now = new Date()) {
  let dues = 0;
  let maitrisees = 0;
  let neuves = 0;
  for (const c of cards) {
    const rec = store.get(c.id);
    if (!rec) neuves++;
    else {
      if (isDue(rec, now)) dues++;
      if (isMastered(rec)) maitrisees++;
    }
  }
  return { dues, maitrisees, neuves, aujourdhui: dues + Math.min(neuves, newLeft(store, now)), total: cards.length };
}

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/**
 * Choisit les éléments d'une séance : { kind: 'position', card } ou { kind: 'chaine', steps: [card…], entiere }.
 * @param {object} o  { cards, store, now, size, rng, seenLines (Set d'« ouverture:ligne » apprises, facultatif), chaines }
 */
export function pickSession({ cards, store, now = new Date(), size = SESSION.defaut, rng = Math.random, seenLines = new Set(), chaines = true }) {
  size = clamp(size, SESSION.min, SESSION.max);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const day = 24 * 3600 * 1000;
  const urgency = (c, rec) => Math.max(0, (now.getTime() - dueOf(rec)) / day) + 2 * (c.frequence ?? 0);

  const due = [];
  const failed = [];
  const fresh = [];
  for (const c of cards) {
    const rec = store.get(c.id);
    if (!rec) fresh.push(c);
    else if (isDue(rec, now)) (rec.fsrs.state === State.Review ? due : failed).push(c);
  }
  due.sort((a, b) => urgency(b, store.get(b.id)) - urgency(a, store.get(a.id)));
  failed.sort((a, b) => urgency(b, store.get(b.id)) - urgency(a, store.get(a.id)));
  const learned = (c) => c.lignes.some((l) => seenLines.has(`${c.ouverture}:${l}`));
  fresh.sort((a, b) => Number(learned(b)) - Number(learned(a)) || a.ply - b.ply || (b.frequence ?? 0) - (a.frequence ?? 0));

  // Les nouvelles positions se répartissent entre ouvertures (une à tour de rôle).
  const perOpening = new Map();
  for (const c of fresh) (perOpening.get(c.ouverture) ?? perOpening.set(c.ouverture, []).get(c.ouverture)).push(c);
  const mixed = [];
  for (let i = 0; mixed.length < fresh.length; i++) for (const list of perOpening.values()) if (list[i]) mixed.push(list[i]);

  const picked = [...due, ...failed].slice(0, size);
  picked.push(...mixed.slice(0, Math.min(newLeft(store, now), size - picked.length)));

  // Enchaînements : une position bien connue et due devient 3 à 5 coups de suite, ou la ligne entière.
  const items = [];
  const used = new Set();
  let nChaines = 0;
  for (const c of picked) {
    if (used.has(c.id)) continue;
    used.add(c.id);
    const rec = store.get(c.id);
    if (chaines && nChaines < 2 && isKnown(rec)) {
      const mine = c.suite.filter((s) => s.moi).map((s) => byId.get(s.id));
      if (mine.length >= 2 && mine.every(Boolean)) {
        const entiere = c.ply <= 1 && mine.every((m) => isKnown(store.get(m.id)));
        const n = entiere ? mine.length : Math.min(mine.length, 2 + Math.floor(rng() * 3)); // + la position elle-même : 3 à 5
        const steps = [c, ...mine.slice(0, n)];
        steps.forEach((s) => used.add(s.id));
        items.push({ kind: 'chaine', steps, entiere });
        nChaines++;
        continue;
      }
    }
    items.push({ kind: 'position', card: c });
  }
  return items.slice(0, size);
}

/** Les coups à jouer pour un élément, dans l'ordre : mon coup, puis (réponse adverse, mon coup)… */
export function movesOf(item) {
  const steps = item.kind === 'chaine' ? item.steps : [item.card];
  const first = steps[0];
  const seq = [{ san: first.san, moi: true, card: first }];
  let mesCoups = 1;
  for (const s of first.suite) {
    if (mesCoups >= steps.length) break;
    seq.push({ san: s.san, moi: s.moi, card: s.moi ? steps.find((c) => c.id === s.id) : null });
    if (s.moi) mesCoups++;
  }
  return seq;
}

/** Une séance en cours : file d'éléments, score, positions ratées reproposées 3 à 5 positions plus tard. */
export class Session {
  constructor(items, { store, now = () => new Date(), rng = Math.random, label = '' } = {}) {
    this.queue = items.map((it) => ({ ...it, essai: 1 }));
    this.i = 0;
    this.store = store;
    this.clock = now;
    this.rng = rng;
    this.label = label;
    this.debut = now();
    this.total = items.length; // éléments de départ (le score ne compte que le premier essai)
    this.bons = 0;
    this.aides = 0;
    this.ratees = new Map(); // id → position
    this.lecons = []; // positions arrivées à 4 échecs pendant la séance
    this.fini = false;
  }

  current() {
    return this.queue[this.i] ?? null;
  }
  done() {
    return this.i >= this.queue.length;
  }
  /** Avancement : éléments de départ traités sur le total. */
  get progress() {
    return { fait: Math.min(this.i, this.queue.length), sur: this.queue.length };
  }

  /**
   * Résultat de l'élément courant : un résultat par position jouée, { card, ok, hint, ms, passe }.
   * Renvoie { lecons: [positions…] }.
   */
  answer(results) {
    const item = this.current();
    if (!item) return { lecons: [] };
    const now = this.clock();
    const lecons = [];
    const allOk = results.every((r) => r.ok);
    const hinted = results.some((r) => r.hint);
    for (const r of results) {
      const rec = this.store.get(r.card.id);
      // Premier essai seulement ; dans un enchaînement, une réussite hors échéance n'est pas enregistrée.
      const record = item.essai === 1 && (!r.ok || !rec || isDue(rec, now));
      if (record) {
        const { lecon } = review(this.store, r.card, gradeFor(r), now);
        if (lecon) lecons.push(r.card);
      }
      if (!r.ok) this.ratees.set(r.card.id, r.card);
    }
    this.lecons.push(...lecons);
    if (item.essai === 1) {
      if (allOk) this.bons++;
      if (hinted) this.aides++;
    }
    // Les positions ratées reviennent 3 à 5 éléments plus loin (2 reprises au plus).
    const failedCards = results.filter((r) => !r.ok).map((r) => r.card);
    if (failedCards.length && item.essai < 3) {
      const at = Math.min(this.queue.length, this.i + 1 + 3 + Math.floor(this.rng() * 3) - 1);
      this.queue.splice(at, 0, { kind: 'position', card: failedCards[0], essai: item.essai + 1 });
    }
    this.i++;
    return { lecons };
  }

  summary() {
    const fin = this.clock();
    return {
      bons: this.bons,
      total: this.total,
      aides: this.aides,
      ms: fin - this.debut,
      ratees: [...this.ratees.values()],
    };
  }

  /** Enregistre la séance dans l'historique (fin normale ou « Quitter »). */
  save(quittee = false) {
    const s = this.summary();
    this.fini = true;
    if (quittee && this.i === 0) return s; // rien joué : rien à garder
    const meta = this.store.meta;
    meta.seances.push({
      date: this.clock().toISOString(),
      label: this.label,
      bons: s.bons,
      total: quittee ? Math.min(this.i, this.total) : s.total,
      ms: s.ms,
      ratees: s.ratees.length,
      quittee,
    });
    meta.seances = meta.seances.slice(-100);
    this.store.saveMeta();
    return s;
  }
}
