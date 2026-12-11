// Stockfish dans le navigateur (WebAssembly « lite », un seul fil), dans un Web Worker.
// Sert à vérifier un coup différent de la solution : est-il aussi gagnant ?
// Fichiers : engine/stockfish-19-lite-single.js et .wasm (licence GPLv3, voir engine/README.md).

let worker = null;
let queue = Promise.resolve();
let listener = null;
let ready = false;

/** Le moteur est-il chargé et prêt ? (sinon, le premier lancement affiche « Chargement du moteur… ») */
export const engineReady = () => ready;

function start() {
  if (worker) return worker;
  worker = new Worker('engine/stockfish-19-lite-single.js');
  worker.onmessage = (e) => {
    const line = String(e.data);
    if (line === 'uciok') ready = true;
    listener?.(line);
  };
  worker.postMessage('uci');
  return worker;
}

/**
 * Évalue une position pour le camp au trait.
 * Renvoie { mate: N | null, cp: N | null, best: 'e2e4' } (mate > 0 : le camp au trait mate).
 */
export function evaluate(fen, { movetime = 1200 } = {}) {
  const job = queue.then(
    () =>
      new Promise((resolve) => {
        const w = start();
        let last = { mate: null, cp: null };
        listener = (line) => {
          if (line.startsWith('info ') && line.includes(' score ')) {
            const mate = line.match(/ score mate (-?\d+)/);
            const cp = line.match(/ score cp (-?\d+)/);
            if (!line.includes('bound')) last = { mate: mate ? Number(mate[1]) : null, cp: cp ? Number(cp[1]) : null };
          } else if (line.startsWith('bestmove')) {
            listener = null;
            resolve({ ...last, best: line.split(' ')[1] });
          }
        };
        w.postMessage('ucinewgame');
        w.postMessage(`position fen ${fen}`);
        w.postMessage(`go movetime ${movetime}`);
      }),
  );
  queue = job.catch(() => {});
  return job;
}

/** Score comparable pour le camp au trait (grand nombre pour un mat). */
export const scoreOf = (r) => (r.mate !== null ? (r.mate > 0 ? 100000 - r.mate * 100 : -100000 - r.mate * 100) : (r.cp ?? 0));
