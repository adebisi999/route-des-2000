// Copie de secours de la progression dans IndexedDB.
// La progression vit dans localStorage (lecture immédiate) ; chaque sauvegarde est aussi recopiée ici.
// Si Safari efface localStorage mais garde IndexedDB (ou l'inverse), on retrouve la progression.
// Sans IndexedDB : on ne fait rien, localStorage reste seul.

const DB = 'route-des-2000-etat';
let dbPromise = null;

function open() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  dbPromise ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('etat');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

/** Recopie le texte JSON de la progression. */
export async function miroirSauver(text) {
  const db = await open();
  if (!db) return;
  try {
    db.transaction('etat', 'readwrite').objectStore('etat').put(text, 'etat');
  } catch {
    /* tant pis : localStorage reste la source principale */
  }
}

/** Le texte JSON de la dernière copie, ou null. */
export async function miroirLire() {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const req = db.transaction('etat').objectStore('etat').get('etat');
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
