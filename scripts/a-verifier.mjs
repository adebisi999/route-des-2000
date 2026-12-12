// Écrit A_VERIFIER.md : les lignes d'ouverture dont la théorie est incertaine (champ « aVerifier »).
// Usage : node scripts/a-verifier.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const dir = new URL('../data/openings/', import.meta.url);
let out = '# À vérifier avec l\'explorateur d\'ouvertures de Lichess\n\nLignes dont je ne suis pas sûr de la théorie (ouverture, ligne, doute). Générée par `node scripts/a-verifier.mjs`.\n\n';
let n = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'index.json')) {
  const o = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  const rows = o.chapitres.flatMap((ch) => ch.lignes.filter((l) => l.aVerifier).map((l) => `- **${l.nom}** (\`${l.id}\`, chapitre « ${ch.nom} ») : ${l.aVerifier}`));
  if (!rows.length) continue;
  out += `## ${o.nom}\n\n${rows.join('\n')}\n\n`;
  n += rows.length;
}
writeFileSync(new URL('../A_VERIFIER.md', import.meta.url), out);
console.log(`A_VERIFIER.md : ${n} ligne(s)`);
