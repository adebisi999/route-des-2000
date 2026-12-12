// Application installable : service worker, bannière de mise à jour, stockage persistant,
// et détection « ouvert dans Safari » (pas depuis l'écran d'accueil).

import { h } from './dom.js';

/** Lancée depuis l'écran d'accueil (plein écran) ? */
export const isStandalone = () => window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;

/** iPhone ou iPad (l'iPad récent se déclare comme un Mac tactile). */
export const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let registration = null;
let reloadWanted = false;

function showUpdateBanner() {
  if (document.getElementById('update-banner')) return;
  const banner = h(
    'div.update-banner',
    { id: 'update-banner', role: 'status' },
    h('span', 'Nouvelle version disponible.'),
    h(
      'button.btn.primary.small',
      {
        onclick: () => {
          // Rechargement uniquement parce que l'utilisateur a touché « Actualiser ».
          reloadWanted = true;
          const waiting = registration?.waiting;
          if (waiting) waiting.postMessage('SKIP_WAITING');
          else location.reload();
        },
      },
      'Actualiser',
    ),
  );
  document.body.append(banner);
}

function watch(reg) {
  const check = () => {
    if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner();
  };
  check();
  reg.addEventListener('updatefound', () => {
    const w = reg.installing;
    w?.addEventListener('statechange', () => {
      if (w.state === 'installed') check();
    });
  });
}

/** Version en cours (celle du service worker qui sert la page). */
export async function currentVersion() {
  try {
    const keys = await caches.keys();
    return keys.find((k) => k.startsWith('r2000-')) ?? null;
  } catch {
    return null;
  }
}

export async function startPwa() {
  if (location.protocol === 'file:') return;
  navigator.storage?.persist?.().catch(() => {});
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadWanted) location.reload();
  });
  try {
    registration = await navigator.serviceWorker.register('sw.js');
  } catch {
    return;
  }
  if (!registration) return;
  watch(registration);
  // On cherche du nouveau au démarrage et chaque fois que l'appli revient au premier plan.
  const look = () => registration.update().catch(() => {});
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && look());
  look();
}

/** État du stockage, pour l'écran Profil. */
export async function storageInfo() {
  const out = { persistant: null, utilise: null, quota: null, installee: isStandalone(), ios: isIos(), hors: 'serviceWorker' in navigator };
  try {
    if (navigator.storage?.persisted) out.persistant = await navigator.storage.persisted();
    if (navigator.storage?.estimate) {
      const e = await navigator.storage.estimate();
      out.utilise = e.usage ?? null;
      out.quota = e.quota ?? null;
    }
  } catch {
    /* indisponible */
  }
  return out;
}
