// Recopie dans sw.js la liste des fichiers du site (FILES) et leur empreinte (VERSION).
// Si un fichier change, l'empreinte change : l'iPhone télécharge alors la nouvelle version.
// Usage : npm run version   (un test vérifie qu'on ne l'a pas oublié)

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const ROOT = fileURLToPath(root);

/** Tous les fichiers servis et gardés hors connexion. */
export function siteFiles() {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(ROOT, p).split(sep).join('/'));
    }
  };
  for (const d of ['js', 'css', 'data', 'icons', 'engine']) walk(join(ROOT, d));
  const keep = (f) => !f.endsWith('.LICENSE.txt') && (!f.startsWith('engine/') || /\.(js|wasm)$/.test(f));
  return [...out.filter(keep).sort(), 'index.html', 'manifest.webmanifest', 'version.json'];
}

export function swFiles(swText) {
  const list = swText.match(/const FILES = \[([\s\S]*?)\];/)[1];
  return [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

export function computeVersion(swText) {
  const hash = createHash('sha256');
  // version.json contient la version elle-même : on ne le compte pas dans l'empreinte.
  for (const f of swFiles(swText).filter((f) => f !== './' && f !== 'version.json').sort()) {
    hash.update(f);
    // Fins de ligne normalisées : même empreinte sous Windows (CRLF) et sur GitHub (LF).
    const bytes = readFileSync(new URL(f, root));
    hash.update(/\.(png|wasm)$/.test(f) ? bytes : Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n')));
  }
  return 'r2000-' + hash.digest('hex').slice(0, 10);
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/').replace(/^\//, '')}`) {
  const file = new URL('sw.js', root);
  let text = readFileSync(file, 'utf8');
  writeFileSync(new URL('version.json', root), '{}\n'); // présent pendant le calcul
  const list = ['./', ...siteFiles()].map((f) => `  '${f}',`).join('\n');
  text = text.replace(/const FILES = \[[\s\S]*?\];/, `const FILES = [\n${list}\n];`);
  const version = computeVersion(text);
  writeFileSync(file, text.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`));
  writeFileSync(new URL('version.json', root), JSON.stringify({ version }) + '\n');
  console.log(`sw.js : ${siteFiles().length} fichiers, VERSION = ${version}`);
}
