// Application installable : manifest, icônes, balises, service worker, chemins relatifs (GitHub Pages en sous-dossier).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { siteFiles, swFiles } from '../scripts/sw-version.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const manifest = JSON.parse(read('manifest.webmanifest'));

/** Largeur et hauteur d'un PNG (lues dans l'en-tête IHDR). */
function pngSize(file) {
  const b = readFileSync(join(ROOT, file));
  assert.equal(b.subarray(1, 4).toString(), 'PNG', `${file} n'est pas un PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

test('manifest : champs demandés', () => {
  assert.equal(manifest.name, 'Route des 2000');
  assert.equal(manifest.short_name, 'Route 2000');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'portrait');
  assert.equal(manifest.background_color, '#262421');
  assert.equal(manifest.theme_color, '#262421');
  assert.equal(manifest.lang, 'fr');
});

test('icônes : elles existent, aux bonnes tailles, dont une « maskable »', () => {
  for (const icon of manifest.icons) {
    assert.ok(existsSync(join(ROOT, icon.src)), `icône absente : ${icon.src}`);
    assert.deepEqual(pngSize(icon.src), icon.sizes.split('x').map(Number), `taille de ${icon.src}`);
    assert.ok(!icon.src.startsWith('/'), 'chemin relatif');
  }
  for (const size of ['192x192', '512x512'])
    assert.ok(manifest.icons.some((i) => i.sizes === size && i.purpose !== 'maskable'), `icône ${size}`);
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'), 'icône maskable 512');
  assert.deepEqual(pngSize('icons/apple-touch-icon.png'), [180, 180]);
});

test('index.html : balises PWA et iPhone', () => {
  const html = read('index.html');
  for (const needle of [
    '<link rel="manifest" href="manifest.webmanifest"',
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png"',
    '<meta name="apple-mobile-web-app-capable" content="yes"',
    '<meta name="mobile-web-app-capable" content="yes"',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"',
    '<meta name="apple-mobile-web-app-title" content="Route 2000"',
    '<meta name="theme-color" content="#262421"',
    'viewport-fit=cover',
  ])
    assert.ok(html.includes(needle), `index.html : « ${needle} » manquant`);
});

test('zones sûres et gestes (CSS)', () => {
  const css = read('css/style.css');
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /touch-action:\s*manipulation/);
  assert.match(css, /overscroll-behavior:\s*none/);
});

test('sw.js met en cache TOUS les fichiers de la liste (ils existent) et ceux du site', () => {
  const sw = read('sw.js');
  const listed = swFiles(sw).filter((f) => f !== './');
  for (const f of listed) assert.ok(existsSync(join(ROOT, f)), `listé mais absent : ${f}`);
  for (const f of siteFiles()) assert.ok(listed.includes(f), `non mis en cache : ${f}`);
  for (const must of ['index.html', 'engine/stockfish-19-lite-single.wasm', 'engine/stockfish-19-lite-single.js', 'data/openings/index.json', 'data/problemes/index.json', 'icons/icon-512.png', 'manifest.webmanifest'])
    assert.ok(listed.includes(must), `${must} doit être précaché`);
  assert.match(sw, /caches\.delete/, 'les anciens caches sont supprimés');
  assert.match(sw, /SKIP_WAITING/, 'mise à jour sur demande');
});

test('version.json suit la VERSION du service worker', () => {
  const v = read('sw.js').match(/const VERSION = '([^']*)';/)[1];
  assert.equal(JSON.parse(read('version.json')).version, v, 'lance « npm run version »');
});

test('GitHub Pages : .nojekyll, 404.html, workflow de déploiement', () => {
  assert.ok(existsSync(join(ROOT, '.nojekyll')));
  assert.match(read('404.html'), /location\.replace/);
  const wf = read('.github/workflows/deploy.yml');
  for (const k of ['npm test', 'npm run build', 'deploy-pages', 'upload-pages-artifact', 'branches: [main]']) assert.ok(wf.includes(k), `deploy.yml : ${k}`);
});

/** Tous les fichiers de code publiés (html, css, js, manifest) sauf les bibliothèques copiées. */
function published() {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(ROOT, p).split(sep).join('/'));
    }
  };
  for (const d of ['js', 'css']) walk(join(ROOT, d));
  return [...out, 'index.html', '404.html', 'manifest.webmanifest', 'sw.js'].filter((f) => !f.startsWith('js/vendor/') && !f.startsWith('engine/'));
}

test('aucun chemin absolu (commençant par « / ») dans le code publié', () => {
  const bad = [];
  const patterns = [
    /(?:href|src|action)\s*=\s*["']\/(?!\/)/g, // href="/…"
    /url\(\s*["']?\/(?!\/)/g, // url(/…)
    /(?:fetch|import|register|Worker)\(\s*["'`]\/(?!\/)/g, // fetch('/…')
    /(?:from|import)\s+["']\/(?!\/)/g, // import … from '/…'
    /"(?:src|start_url|scope)"\s*:\s*"\//g, // manifest
  ];
  for (const f of published()) {
    const text = read(f);
    for (const re of patterns) for (const m of text.matchAll(re)) bad.push(`${f} : ${m[0]}`);
  }
  assert.deepEqual(bad, []);
});

test('échiquier Chessground : jeux de pièces complets, licences et crédits', () => {
  const css = read('css/plateau.css');
  const credits = read('CREDITS.md');
  assert.match(read('LICENSE'), /GNU GENERAL PUBLIC LICENSE/);
  for (const set of ['cburnett', 'merida', 'chessnut', 'rhosgfx']) {
    for (const p of ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'])
      assert.ok(existsSync(join(ROOT, `icons/pieces/${set}/${p}.svg`)), `pièce manquante : ${set}/${p}`);
    assert.ok(css.includes(`data-pieces='${set}'`), `${set} absent de plateau.css`);
    assert.ok(credits.includes(set), `${set} absent de CREDITS.md`);
  }
  for (const b of ['foret', 'bois', 'nuit', 'rose']) assert.ok(css.includes(`data-board='${b}'`));
  assert.ok(!credits.includes('| oui |') || !/staunty[^\n]*\| oui/.test(credits), 'staunty (NC) ne doit pas être gardé');
  assert.ok(!existsSync(join(ROOT, 'icons/pieces/staunty')), 'jeu non compatible GPL présent');
});
