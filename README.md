# Route des 2000

Application d'entraînement aux échecs (ouvertures, tactique, entraînement rapide), pensée pour iPhone.
Gratuite, sans compte, sans serveur : un site statique qui marche aussi **hors connexion**.

Adresse : https://adebisi999.github.io/route-des-2000/

## Installer sur l'iPhone

1. Ouvre l'adresse ci-dessus **dans Safari**.
2. Touche le bouton **Partager** (le carré avec la flèche vers le haut).
3. Choisis **« Sur l'écran d'accueil »**.
4. Touche **Ajouter**.
5. Lance l'application avec **l'icône** (le cavalier vert) : elle s'ouvre en plein écran.

Garde ta progression : n'efface pas les données du site dans Safari (Réglages, Safari, Données de sites web),
et exporte-la de temps en temps (onglet Profil, « Exporter ma progression »).

## Technique

- HTML, CSS et JavaScript simples (modules ES), sans framework ni étape de build pour le site.
- Règles des échecs : chess.js 1.4.0 (BSD-2). Planification des révisions : ts-fsrs 6.0.1 (MIT).
- Stockfish 19 « lite » monothread en WebAssembly, dans un Web Worker (`engine/`, licence GPLv3 :
  voir `engine/LICENSE.txt`, code source : https://github.com/official-stockfish/Stockfish et
  https://github.com/nmrugg/stockfish.js).
- Problèmes de tactique : base libre Lichess (CC0) et problèmes vérifiés avec Stockfish.
- Service worker (`sw.js`) : tout le site est copié sur l'appareil. Cache d'abord pour les fichiers,
  réseau d'abord pour `version.json`. Une bannière « Nouvelle version disponible » propose d'actualiser ;
  la page ne se recharge jamais toute seule.
- Tous les chemins sont relatifs : le site vit dans un sous-dossier de GitHub Pages.

## Commandes

| Commande | Effet |
|---|---|
| `npm test` | tous les tests (rejeu de chaque ligne d'ouverture et de chaque problème, PWA, hors ligne) |
| `npm run version` | met à jour la liste des fichiers et la version dans `sw.js` (à faire après toute modification) |
| `npm run build` | fabrique le site à publier dans `dist/` |
| `npm run serve` | sert le site sur http://localhost:8080 (et sur le Wi-Fi pour l'iPhone) |
| `npm run icons` | regénère les icônes (cavalier vert) |
| `node scripts/e2e/hors-ligne.mjs` | test navigateur : réseau coupé, rechargement, mise à jour (voir l'en-tête du fichier) |

Le hook `.githooks/pre-commit` lance les tests avant chaque commit (`git config core.hooksPath .githooks`).

## Publication (GitHub Pages)

À chaque push sur `main`, `.github/workflows/deploy.yml` lance les tests, fabrique `dist/` et le publie.
Réglage à faire une seule fois : dépôt, **Settings, Pages, Source : GitHub Actions**.

## Audit Lighthouse

`rapports/lighthouse.report.html` (version 13). La catégorie « PWA » n'existe plus depuis Lighthouse 12 :
l'installabilité est vérifiée par `tests/pwa.test.mjs` et le test hors ligne. Voir le rapport pour les notes.
