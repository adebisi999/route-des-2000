// Mémoire de l'entraînement rapide : une fiche par position (état FSRS), des compteurs du jour,
// et l'historique des séances. Stockée dans IndexedDB ; tout est aussi gardé en mémoire.
// Sans IndexedDB (tests, navigation privée), la mémoire seule sert : rien ne casse.

const DB_NAME = 'route-des-2000-cartes';

export class Store {
  /** @param {{put?:(rec)=>void, putMeta?:(meta)=>void, clear?:()=>void}} backend */
  constructor(backend = {}) {
    this.backend = backend;
    this.cards = new Map(); // id → fiche
    this.meta = { nouveaux: { jour: null, n: 0 }, seances: [], sons: false };
  }
  get(id) {
    return this.cards.get(id) ?? null;
  }
  set(rec) {
    this.cards.set(rec.id, rec);
    this.backend.put?.(rec);
  }
  saveMeta() {
    this.backend.putMeta?.(this.meta);
  }
  /** Tout le contenu, en objet JSON (pour l'export). */
  exportData() {
    return { cartes: [...this.cards.values()], meta: this.meta };
  }
  /** Remplace tout le contenu (import). */
  importData(data) {
    this.cards = new Map();
    this.backend.clear?.();
    for (const rec of data?.cartes ?? []) this.set(rec);
    this.meta = { nouveaux: { jour: null, n: 0 }, seances: [], sons: false, ...(data?.meta ?? {}) };
    this.saveMeta();
  }
  clear() {
    this.importData({});
  }
}

const wrap = (req) =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

let shared = null;

/** Le magasin du navigateur (ouvert une seule fois). */
export async function getStore() {
  if (shared) return shared;
  const store = new Store();
  shared = store;
  if (typeof indexedDB === 'undefined') return store;
  try {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore('cartes', { keyPath: 'id' });
      open.result.createObjectStore('meta');
    };
    const db = await wrap(open);
    const tx = (name, mode = 'readonly') => db.transaction(name, mode).objectStore(name);
    for (const rec of await wrap(tx('cartes').getAll())) store.cards.set(rec.id, rec);
    const meta = await wrap(tx('meta').get('meta'));
    if (meta) store.meta = { ...store.meta, ...meta };
    store.backend = {
      put: (rec) => tx('cartes', 'readwrite').put(rec),
      putMeta: (m) => tx('meta', 'readwrite').put(m, 'meta'),
      clear: () => tx('cartes', 'readwrite').clear(),
    };
  } catch {
    /* IndexedDB refusé : on reste en mémoire */
  }
  return store;
}
