// Réglages d'apparence et de retour (sons, vibrations, animations). Stockés avec la progression.

import { getState, update } from './storage.js';

export const DEFAUT = {
  theme: 'systeme', // systeme | clair | sombre
  plateau: 'foret', // foret | bois | nuit | rose
  pieces: 'cburnett', // cburnett | merida | chessnut | rhosgfx
  vitesse: 'normale', // lente | normale | rapide
  sons: true,
  vibrations: true,
  celebrations: true,
  mouvementReduit: false,
  suiteAuto: true, // variante suivante automatique
  notation: 'mots', // mots | lettres-fr | lettres-en
};

export const PLATEAUX = { foret: 'Forêt verte', bois: 'Classique bois', nuit: 'Nuit bleue', rose: 'Rose' };
export const PIECES = { cburnett: 'Classique', merida: 'Merida', chessnut: 'Chessnut', rhosgfx: 'Rhos' };
export const DUREES = { lente: 320, normale: 180, rapide: 90 };

export const getReglages = () => ({ ...DEFAUT, ...(getState().reglages ?? {}) });

const systemeReduit = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** Mouvement réduit : réglage de l'appli ou réglage du téléphone. */
export const mouvementReduit = () => getReglages().mouvementReduit || systemeReduit();
/** Durée des animations de l'échiquier, en millisecondes. */
export const dureeAnim = () => (mouvementReduit() ? 0 : DUREES[getReglages().vitesse] ?? 180);

export function setReglage(cle, valeur) {
  update((s) => (s.reglages = { ...getReglages(), [cle]: valeur }));
  applyReglages();
}

/** Applique les réglages à la page (thème, plateau, pièces). */
export function applyReglages() {
  const r = getReglages();
  const root = document.documentElement;
  root.dataset.theme = { systeme: 'systeme', clair: 'light', sombre: 'dark' }[r.theme] ?? 'systeme';
  root.dataset.board = r.plateau;
  root.dataset.pieces = r.pieces;
  root.classList.toggle('reduit', mouvementReduit());
  root.style.setProperty('--anim', `${dureeAnim()}ms`);
}
