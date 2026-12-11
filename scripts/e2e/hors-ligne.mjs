// Test hors connexion avec Playwright : publie dist/ comme GitHub Pages (dans un sous-dossier
// /route-des-2000/), charge le site, COUPE LE RÉSEAU, recharge, et vérifie qu'une ligne
// d'ouverture, un problème, l'entraînement rapide et la progression fonctionnent.
//
// Pré-requis (hors dépôt, rien n'est ajouté au site) :
//   npm run build
//   npm i --no-save playwright-core   (ou PLAYWRIGHT_CORE=chemin/vers/playwright-core)
//   CHROME=chemin/vers/chrome.exe     (sinon : Chrome standard de Windows)
// Usage : node scripts/e2e/hors-ligne.mjs

import { appendFileSync, createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DIST = join(ROOT, 'dist');
const BASE = '/route-des-2000/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.wasm': 'application/wasm' };

const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE ?? join(ROOT, 'outils/e2e/node_modules/playwright-core/index.mjs')).href);
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!path.startsWith(BASE)) return res.writeHead(404).end('hors sous-dossier');
  let file = normalize(join(DIST, path.slice(BASE.length)));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(readFileSync(join(DIST, '404.html'))); // comme GitHub Pages
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}${BASE}`;

const browser = await pw.chromium.launch({ executablePath: chrome });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

try {
  // 1) En ligne : premier chargement, le service worker met tout en cache.
  await page.goto(url);
  await page.waitForSelector('h1');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const cached = await page.evaluate(async () => {
    const k = (await caches.keys())[0];
    const c = await caches.open(k);
    return { key: k, n: (await c.keys()).length, wasm: !!(await c.match('engine/stockfish-19-lite-single.wasm')) };
  });
  check('copie complète du site dans le cache', cached.n >= 80 && cached.wasm, `${cached.n} fichiers, version ${cached.key}`);
  await page.reload(); // la page est maintenant contrôlée par le service worker
  await page.waitForSelector('h1');

  // Progression : mon Elo passe à 1234, un problème sera résolu hors ligne.
  await page.evaluate(async () => {
    const s = await import('./js/storage.js');
    s.update((st) => (st.elo = 1234));
  });

  // 2) Réseau coupé, rechargement.
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('h1');
  check('l’accueil se charge sans réseau', (await page.locator('h1').first().innerText()).includes('Route des 2000'));
  check('la progression est conservée', (await page.locator('.elo').innerText()) === '1234');

  // Une ligne d'ouverture : échiquier + explication + avance d'un coup.
  await page.goto(`${url}#/ouverture/italienne/apprendre`);
  await page.waitForSelector('.board-svg');
  const explain = await page.locator('.explain').first().innerText();
  check('une ligne d’ouverture s’affiche hors ligne', explain.length > 20, explain.slice(0, 50));

  // Un problème de tactique.
  await page.goto(`${url}#/tactique`);
  await page.waitForSelector('.problem-head');
  check('un problème de tactique s’affiche hors ligne', (await page.locator('.problem-head').innerText()).length > 5);

  // Entraînement rapide : une position, un coup faux (Passer) puis le bon coup expliqué.
  await page.goto(`${url}#/pratiquer`);
  await page.waitForSelector('.pr-consigne');
  await page.getByRole('button', { name: 'Passer' }).click();
  await page.waitForSelector('text=Compris');
  check('l’entraînement rapide marche hors ligne', true);

  // Stockfish (WebAssembly) : le moteur démarre depuis le cache.
  const sf = await page.evaluate(async () => {
    const { evaluate } = await import('./js/engine.js');
    const r = await evaluate('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', { movetime: 300 });
    return r.best;
  });
  check('Stockfish répond hors ligne', /^[a-h][1-8][a-h][1-8]/.test(sf), sf);

  // La page 404 ramène à l'accueil.
  await context.setOffline(false);
  const r404 = await page.goto(`${url}nexiste/pas`);
  check('une adresse inconnue donne la page 404', r404.status() === 404);
  await page.waitForURL((u) => u.pathname === BASE, { timeout: 10000 });
  await page.waitForSelector('h1');
  check('retour à l’accueil depuis la 404', (await page.locator('h1').first().innerText()).includes('Route des 2000'));
  // Mise à jour : un nouveau sw.js apparaît → bannière, SANS rechargement tant qu'on ne touche pas « Actualiser ».
  await page.goto(url);
  await page.waitForSelector('h1');
  await page.evaluate(() => (window.__marqueur = 'pas-recharge'));
  appendFileSync(join(DIST, 'sw.js'), '\n// nouvelle version simulée\n');
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await page.waitForSelector('#update-banner', { timeout: 15000 });
  await page.waitForTimeout(1500);
  check('bannière « Nouvelle version disponible » sans rechargement automatique', (await page.evaluate(() => window.__marqueur)) === 'pas-recharge');
  await page.getByRole('button', { name: 'Actualiser' }).click();
  await page.waitForFunction(() => window.__marqueur === undefined, null, { timeout: 15000 });
  check('« Actualiser » recharge l’application', true);
  check('aucune erreur JavaScript', errors.length === 0, errors.join(' | '));
} finally {
  await browser.close();
  server.close();
}
const ko = results.filter((r) => !r).length;
console.log(ko ? `\n${ko} vérification(s) en échec.` : `\nTout est bon (${results.length} vérifications).`);
process.exit(ko ? 1 : 0);
