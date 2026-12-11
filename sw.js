// Service worker : garde une copie de tous les fichiers pour marcher hors connexion.
// Quand un fichier change, augmenter VERSION : l'appli se met alors à jour.
// Un test (tests/sw.test.mjs) vérifie que FILES liste bien tous les fichiers du site.

const VERSION = 'r2000-47fd4b620f';

const FILES = [
  './',
  'css/style.css',
  'data/frequences.json',
  'data/openings/caro-kann-avance.json',
  'data/openings/contre-c4-cf3.json',
  'data/openings/contre-ecossaise.json',
  'data/openings/contre-espagnole.json',
  'data/openings/contre-gambits.json',
  'data/openings/contre-italienne.json',
  'data/openings/contre-londres.json',
  'data/openings/contre-pirc-moderne.json',
  'data/openings/contre-scandinave.json',
  'data/openings/ecossaise.json',
  'data/openings/evans.json',
  'data/openings/francaise-avance.json',
  'data/openings/gambit-dame-refuse.json',
  'data/openings/index.json',
  'data/openings/italienne.json',
  'data/openings/smith-morra.json',
  'data/problemes/combinaison-1200.json',
  'data/problemes/combinaison-1300.json',
  'data/problemes/combinaison-1400.json',
  'data/problemes/combinaison-1600.json',
  'data/problemes/combinaison-1700.json',
  'data/problemes/combinaison-1800.json',
  'data/problemes/combinaison-1900.json',
  'data/problemes/combinaison-2000.json',
  'data/problemes/combinaison-2200.json',
  'data/problemes/combinaison-2300.json',
  'data/problemes/combinaison-2400.json',
  'data/problemes/combinaison-2500.json',
  'data/problemes/combinaison-2600.json',
  'data/problemes/finale-1000.json',
  'data/problemes/finale-1100.json',
  'data/problemes/finale-1200.json',
  'data/problemes/finale-1300.json',
  'data/problemes/finale-1400.json',
  'data/problemes/finale-1500.json',
  'data/problemes/finale-1700.json',
  'data/problemes/finale-1800.json',
  'data/problemes/finale-1900.json',
  'data/problemes/finale-2000.json',
  'data/problemes/finale-2100.json',
  'data/problemes/finale-2300.json',
  'data/problemes/finale-2500.json',
  'data/problemes/index.json',
  'data/problemes/mat-1000.json',
  'data/problemes/mat-1300.json',
  'data/problemes/mat-1400.json',
  'data/problemes/mat-1500.json',
  'data/problemes/mat-1600.json',
  'data/problemes/mat-1700.json',
  'data/problemes/mat-2000.json',
  'data/problemes/mat-2100.json',
  'data/problemes/mat-2400.json',
  'data/problemes/mat-2500.json',
  'data/problemes/mat-2600.json',
  'engine/stockfish-19-lite-single.js',
  'engine/stockfish-19-lite-single.wasm',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/app.js',
  'js/board.js',
  'js/cartes.js',
  'js/dom.js',
  'js/engine.js',
  'js/francais.js',
  'js/miroir.js',
  'js/openings.js',
  'js/pieces.js',
  'js/positions.js',
  'js/pratique.js',
  'js/problemes.js',
  'js/pwa.js',
  'js/storage.js',
  'js/trainer.js',
  'js/vendor/chess.js',
  'js/vendor/ts-fsrs.js',
  'js/views/accueil.js',
  'js/views/bibliotheque.js',
  'js/views/entrainement.js',
  'js/views/essai.js',
  'js/views/ouverture.js',
  'js/views/pratique.js',
  'js/views/profil.js',
  'js/views/tactique.js',
  'index.html',
  'manifest.webmanifest',
  'version.json',
];

// Installation : toute la copie du site est téléchargée. La nouvelle version attend
// (« waiting ») jusqu'à ce que l'utilisateur touche « Actualiser » : jamais de rechargement surprise.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)));
});

// La page demande d'activer la nouvelle version.
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

// Au démarrage de la nouvelle version : on supprime les anciens caches.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isVersionFile = (url) => new URL(url).pathname.endsWith('/version.json');

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Réseau d'abord pour le petit fichier de version (savoir s'il existe du nouveau), copie locale en secours.
  if (isVersionFile(req.url)) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })),
    );
    return;
  }
  // Cache d'abord pour tous les fichiers du site (rapide, marche hors connexion), sinon le réseau.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
