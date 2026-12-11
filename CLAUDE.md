# Route des 2000

Application web d'entraînement aux échecs, pensée d'abord pour iPhone, gratuite,
hébergée sur GitHub Pages. Elle remplace l'ancien projet « Chess Maison » (archive :
`Documents/chessMaison-archive-2026-12-11.zip`).

## Pour qui
Débutant (~1000 Elo en rapide), objectif 2000. Joue 1.e4 avec les Blancs, 1...e5 contre
1.e4 avec les Noirs. Faiblesses : attaques rapides subies avec les Noirs, pièces laissées
en prise, finales.

Tout en français, langage simple : « Cavalier en f3 », jamais une abréviation seule.

## Technique
- Site statique HTML/CSS/JS, modules ES, **sans framework, sans étape de build**,
  sans serveur, sans compte. Aucune dépendance chargée depuis un CDN.
- Règles : `js/vendor/chess.js` (chess.js 1.4.0, BSD-2, copié dans le dépôt).
- Échiquier et pièces : SVG dessinés pour le projet (pas d'Unicode, pas d'images d'autres
  applis). Identité propre : aucun logo, nom, mascotte ou image d'une autre appli.
- PWA installable, marche hors ligne (`sw.js` précache tous les fichiers ; un test vérifie
  que la liste est complète).
- Progression dans localStorage, export/import en JSON copié-collé.
- Design sombre, tactile, cibles ≥ 44 px, échiquier pleine largeur.
- Dépôt GitHub public, GitHub Pages depuis `main`, racine. Chemins toujours relatifs.
- Les PDF de `docs/` sont des livres sous droits : **jamais dans Git** (voir .gitignore).
  On s'en inspire pour les explications, sans copier de longs passages.

## Modules
1. **Ouvertures (priorité)** : Bibliothèque → Ouverture → Chapitres → Lignes.
   Apprendre (coup par coup, flèche + carte d'explication, « Que faire ensuite »),
   Réviser (lignes entières, boîtes de Leitner, `js/trainer.js`), Pratiquer (voir ci-dessous).
   Chapitres = réponses principales adverses, 8 à 12 lignes chacun, jusqu'au coup 10 à 14.
   Données : `data/openings/<id>.json`, coups en SAN anglais, explication pour chaque coup.
2. **Tactique** : objectif ~10 000 problèmes (Lichess CC0 + Stockfish), dans `data/problemes/`, niveaux 1000 à 3000,
   difficulté adaptative, solution en plusieurs coups, thème et explication à la fin.
2 bis. **Pratiquer** (`js/views/pratique.js`, `js/pratique.js`, `js/positions.js`, `js/cartes.js`) : séances
   rapides de 10 à 20 positions sur l'échiquier, sans carte à retourner. Une position = un moment
   où c'est à moi de jouer (id = position + coup, partagée entre ouvertures). Choix par FSRS
   (`js/vendor/ts-fsrs.js`, ts-fsrs 6.0.1 MIT empaqueté avec esbuild, sans build pour le site) :
   dues, ratées, puis nouvelles (15/jour). Notes déduites : faux=Again, indice=Hard, juste=Good,
   juste <3 s=Easy. Fiches dans IndexedDB (export/import avec la sauvegarde du Profil).
   `data/frequences.json` (explorateur Lichess, `node scripts/frequences.mjs`) donne la fréquence des
   coups adverses. Tests : `tests/pratique.test.mjs`.
3. **Accueil et suivi** : Elo modifiable, barre vers 2000, série de jours, programme du
   jour, statistiques.

## Les 15 ouvertures (ordre des vagues)
Vague 1 : Italienne, Smith-Morra, Contre l'Italienne.
Vague 2 : Évans, Écossaise, Contre l'Espagnole.
Puis : Française avance, Caro-Kann avance, Contre la Scandinave, Contre Pirc/Moderne,
Contre l'Écossaise, Contre les gambits (Danois, Roi, Göring), Gambit Dame refusé,
Contre le Londres, Contre 1.c4 et 1.Cf3.

## Fabrication des ouvertures
- Sources compactes : `scripts/sources/<id>.mjs` (chapitres, `base` commune, lignes en SAN,
  notes écrites à la main par début de coups, « Que faire ensuite »). `_common.mjs` = notes partagées.
- `node scripts/extend-lines.mjs <id> <cache.json>` (internet) prolonge les lignes trop courtes
  avec les coups les plus joués par les maîtres (explorateur Lichess `masters`) et réécrit la source.
- `node scripts/build-openings.mjs [id]` génère `data/openings/<id>.json` : coups rejoués par
  chess.js, SAN du moteur, explication = note écrite à la main sinon calculée par
  `scripts/explain.mjs`. Refuse un répertoire incohérent (deux coups différents dans la même position).
- Note sur 5 (`note`, `pourquoi`) dans `data/openings/index.json` : utilité pour CE joueur.

## Façon de travailler
- `npm test` (node --test, sans dépendance) rejoue TOUTES les lignes avec chess.js et
  échoue à la moindre erreur. Le hook `.githooks/pre-commit` le lance avant chaque commit.
- Ne jamais écrire un coup sans le valider par le moteur.
- Signaler (champ `aVerifier` dans les données + message) toute théorie incertaine, à
  vérifier avec l'explorateur d'ouvertures de Lichess.
- Une vague à la fois ; à la fin, déployer et dire quoi tester sur l'iPhone.
- Commits clairs, en français.
- Expliquer simplement ce qui est fait.
