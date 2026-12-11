// Fabrique le site à publier dans dist/ : met à jour sw.js (liste des fichiers + version) puis
// copie uniquement ce qui sert au site (pas les tests, scripts, livres, outils).
// Usage : npm run build

import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteFiles } from './sw-version.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [join(root, 'scripts', 'sw-version.mjs')], { stdio: 'inherit' });

const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
for (const f of [...siteFiles(), 'sw.js', '404.html', '.nojekyll']) {
  mkdirSync(dirname(join(dist, f)), { recursive: true });
  cpSync(join(root, f), join(dist, f));
}
const { version } = JSON.parse(readFileSync(join(dist, 'version.json'), 'utf8'));
console.log(`dist/ prêt (${siteFiles().length + 3} fichiers, version ${version})`);
