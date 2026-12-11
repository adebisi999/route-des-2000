// Banque de problèmes : choix du prochain problème et niveau adaptatif (testé par node --test).
//
// Fichiers : data/problemes/index.json et data/problemes/<categorie>-<elo>.json.
// Un problème : { id, fen, dernierCoup?, solution:[uci], reponses:[uci], coups, elo,
//                 categorie, theme, ouverture, explication, source }

/** Durée (nombre de MES coups) conseillée selon le niveau. */
export function adaptiveRange(niveau) {
  if (niveau < 1250) return [2, 3];
  if (niveau < 1750) return [4, 5];
  if (niveau < 2250) return [5, 7];
  return [7, 10];
}

/** Nouveau niveau après un problème (comme un classement Elo, K = 24). */
export function updateLevel(niveau, elo, ok) {
  const expected = 1 / (1 + 10 ** ((elo - niveau) / 400));
  const next = Math.round(niveau + 24 * ((ok ? 1 : 0) - expected));
  return Math.max(800, Math.min(3000, next));
}

/**
 * Fichiers à charger : la catégorie voulue (ou toutes), les paliers d'Elo proches du niveau
 * qui contiennent des problèmes de la bonne durée. On élargit si besoin.
 */
export function filesToLoad(index, { niveau, categorie = 'toutes', range }) {
  const [min, max] = range;
  const ok = (f) => (categorie === 'toutes' || f.categorie === categorie) && Object.keys(f.coups).some((k) => k >= min && k <= max);
  for (const spread of [100, 200, 400, 800, 3000]) {
    const files = index.fichiers.filter((f) => ok(f) && Math.abs(f.elo - niveau) <= spread);
    if (files.length) return files.map((f) => f.fichier);
  }
  return [];
}

/**
 * Choisit un problème pas encore vu, de la bonne durée, le plus proche du niveau.
 * Un peu de hasard parmi les plus proches pour varier.
 */
export function pickProblem(list, { niveau, range, mesOuvertures = false, vus = [], rng = Math.random }) {
  const seen = new Set(vus);
  const [min, max] = range;
  let pool = list.filter((p) => p.coups >= min && p.coups <= max && (!mesOuvertures || p.ouverture));
  if (!pool.length) return null;
  const fresh = pool.filter((p) => !seen.has(p.id));
  if (fresh.length) pool = fresh;
  pool.sort((a, b) => Math.abs(a.elo - niveau) - Math.abs(b.elo - niveau));
  const top = pool.slice(0, Math.max(1, Math.min(8, pool.length)));
  return top[Math.floor(rng() * top.length)];
}

/** Coup UCI → objet coup chess.js. */
export const uciMove = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
