// Profil : sauvegarde (export / import en JSON copié-collé), remise à zéro, à propos.

import { getStore } from '../cartes.js';
import { h, toast } from '../dom.js';
import { storageInfo } from '../pwa.js';
import { DEFAUT, PIECES, PLATEAUX, getReglages, setReglage } from '../reglages.js';
import { exportJson, getState, importJson, resetAll, update } from '../storage.js';

/** Sauvegarde complète : progression (localStorage) + positions de l'entraînement rapide (IndexedDB). */
async function exportAll() {
  const store = await getStore();
  return JSON.stringify({ ...JSON.parse(exportJson()), pratique: store.exportData() });
}

async function importAll(text) {
  const data = JSON.parse(text);
  const pratique = data.pratique;
  delete data.pratique;
  importJson(JSON.stringify(data));
  const store = await getStore();
  if (pratique) store.importData(pratique);
  else store.clear();
}

/** Pastilles de choix (une seule active) qui se redessinent quand on touche. */
function choix(titre, cle, options, aide) {
  const host = h('div.chips');
  const draw = () => {
    const actuel = getReglages()[cle];
    host.replaceChildren(
      ...Object.entries(options).map(([val, label]) =>
        h('button.chip', { class: actuel === val ? 'on' : '', 'aria-pressed': actuel === val, onclick: () => (setReglage(cle, val), draw()) }, label),
      ),
    );
  };
  draw();
  return h('div.reglage', h('b', titre), aide ? h('p.muted.small', aide) : null, host);
}

function interrupteur(titre, cle, aide) {
  const box = h('input', { type: 'checkbox', checked: !!getReglages()[cle], 'aria-label': titre, onchange: () => setReglage(cle, box.checked) });
  return h('label.reglage.row.between', h('span', h('b', titre), aide ? h('div.muted.small', aide) : null), box);
}

function apercuPlateau() {
  return h('div.apercu-plateaux', ...Object.keys(PLATEAUX).map((k) => h('span.mini-plateau', { 'data-b': k })));
}

function reglagesCards() {
  return h(
    'div',
    h('section.card', h('h2', 'Apparence'), choix('Thème', 'theme', { systeme: 'Système', clair: 'Clair', sombre: 'Sombre' })),
    h(
      'section.card',
      h('h2', 'Échiquier'),
      choix('Plateau', 'plateau', PLATEAUX),
      apercuPlateau(),
      choix('Pièces', 'pieces', PIECES, 'Dessins libres de Lichess (voir CREDITS.md).'),
      h('div.apercu-pieces', ...Object.keys(PIECES).map((k) => h('span', { class: 'mini-piece', style: `background-image:url(icons/pieces/${k}/wN.svg)` }))),
    ),
    h(
      'section.card',
      h('h2', 'Retour'),
      interrupteur('Effets sonores', 'sons', 'Sons courts et doux (ils démarrent après ton premier toucher).'),
      interrupteur('Vibrations', 'vibrations', 'Si ton téléphone l’accepte.'),
      interrupteur('Célébrations', 'celebrations', 'Confettis en fin de séance.'),
      interrupteur('Mouvement réduit', 'mouvementReduit', 'Moins d’animations (suit aussi le réglage de ton téléphone).'),
      interrupteur('Variante suivante automatique', 'suiteAuto'),
      choix('Vitesse des animations', 'vitesse', { lente: 'Lente', normale: 'Normale', rapide: 'Rapide' }),
      h('a.btn', { href: '#/labo-echiquier' }, 'Labo de l’échiquier'),
    ),
  );
}

const mo = (n) => `${(n / 1048576).toFixed(n > 10485760 ? 0 : 1)} Mo`;

/** État du stockage et conseils pour l'iPhone. */
function storageCard() {
  const state = h('p.muted', 'Je regarde le stockage…');
  const card = h(
    'section.card',
    h('h2', 'Stockage et hors connexion'),
    state,
    h('p.small', h('b', 'Important sur iPhone : '), 'ne supprime pas les données du site dans Safari (Réglages, Safari, Données de sites web), sinon ta progression est perdue. Exporte-la de temps en temps.'),
  );
  storageInfo().then((i) => {
    const lines = [
      i.persistant === null ? 'Stockage durable : non pris en charge ici.' : i.persistant ? 'Stockage durable : accordé, le navigateur ne devrait pas effacer ta progression.' : 'Stockage durable : pas encore accordé, le navigateur peut effacer ta progression en cas de manque de place.',
      i.utilise !== null ? `Place utilisée : ${mo(i.utilise)}${i.quota ? ` sur ${mo(i.quota)}` : ''}.` : null,
      i.hors ? 'Hors connexion : le site se garde sur ton appareil.' : 'Hors connexion : non disponible dans ce navigateur.',
    ].filter(Boolean);
    state.replaceChildren(...lines.map((t) => h('span', t, h('br'))));
    if (i.ios && !i.installee)
      card.append(h('p.small.warn', h('b', 'Tu utilises Safari, pas l’icône de l’écran d’accueil. '), 'Safari peut effacer les données d’un site après 7 jours sans visite. Installe l’application (Partager, puis Sur l’écran d’accueil) pour garder ta progression.'));
  });
  return card;
}

export function render(view) {
  const out = h('textarea.input.code', { rows: 4, readonly: true, 'aria-label': 'Ma sauvegarde' });
  const inp = h('textarea.input.code', { rows: 4, placeholder: 'Colle ici une sauvegarde…', 'aria-label': 'Sauvegarde à importer' });

  view.append(
    h('header.page-head', h('h1', 'Paramètres')),
    reglagesCards(),
    storageCard(),
    h(
      'section.card',
      h('h2', 'Mes initiales'),
      h('p.muted', 'Elles s’affichent dans le rond en haut à droite.'),
      h('input.input', {
        maxlength: 2,
        value: getState().initiales ?? 'K',
        'aria-label': 'Mes initiales',
        oninput: (e) => update((st) => (st.initiales = e.target.value.trim().slice(0, 2) || 'K')),
      }),
    ),
    h(
      'section.card',
      h('h2', 'Exporter ma progression'),
      h('p.muted', 'Ta progression reste dans ce navigateur. Copie ce texte (dans tes Notes, par exemple) pour la garder ou la passer sur un autre appareil.'),
      h(
        'button.btn.primary',
        {
          onclick: async () => {
            out.value = await exportAll();
            try {
              await navigator.clipboard.writeText(out.value);
              toast('Sauvegarde copiée');
            } catch {
              out.select();
              toast('Sélectionne le texte et copie-le');
            }
          },
        },
        'Exporter ma progression',
      ),
      h(
        'button.btn',
        {
          onclick: async () => {
            out.value = await exportAll();
            const a = h('a', { href: URL.createObjectURL(new Blob([out.value], { type: 'application/json' })), download: `route-des-2000-${new Date().toISOString().slice(0, 10)}.json` });
            document.body.append(a);
            a.click();
            a.remove();
          },
        },
        'Télécharger un fichier',
      ),
      out,
    ),
    h(
      'section.card',
      h('h2', 'Importer une sauvegarde'),
      inp,
      h(
        'button.btn',
        {
          onclick: async () => {
            try {
              await importAll(inp.value.trim());
              toast('Progression restaurée');
              location.hash = '#/accueil';
            } catch (e) {
              toast(e instanceof SyntaxError ? 'Ce texte n’est pas une sauvegarde valide.' : e.message);
            }
          },
        },
        'Importer',
      ),
    ),
    h(
      'section.card',
      h('h2', 'Outils'),
      h('a.btn', { href: '#/essai' }, 'Échiquier d’essai'),
      h(
        'button.btn.danger',
        {
          onclick: async () => {
            if (confirm('Effacer toute ta progression ? Pense à copier ta sauvegarde avant.')) {
              resetAll();
              (await getStore()).clear();
              toast('Progression effacée');
              location.hash = '#/accueil';
            }
          },
        },
        'Tout effacer',
      ),
    ),
    h(
      'section.card.muted.small',
      h('h2', 'À propos'),
      h('p', 'Route des 2000 — application gratuite, sans compte, qui marche hors connexion.'),
      h('p', 'Règles des échecs : chess.js (licence BSD-2). Planification des révisions : ts-fsrs (licence MIT). Problèmes de tactique : base libre Lichess (CC0).'),
    ),
  );
}
