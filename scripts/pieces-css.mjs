// Fabrique css/plateau.css : jeux de pièces (SVG de Lichess, voir CREDITS.md) et thèmes de plateau.
// Usage : node scripts/pieces-css.mjs
import { writeFileSync } from 'node:fs';

const SETS = ['cburnett', 'merida', 'chessnut', 'rhosgfx'];
const ROLES = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
const BOARDS = {
  foret: ['#eeeed2', '#769656'],
  bois: ['#f0d9b5', '#b58863'],
  nuit: ['#c9d3e3', '#4a6a94'],
  rose: ['#f6e3e8', '#d98ba3'],
};

let css = '/* Généré par scripts/pieces-css.mjs : ne pas modifier à la main. */\n\n/* Pièces */\n';
for (const set of SETS)
  for (const color of ['w', 'b'])
    for (const [k, role] of Object.entries(ROLES))
      css += `html[data-pieces='${set}'] piece.${color === 'w' ? 'white' : 'black'}.${role} { background-image: url('../icons/pieces/${set}/${color}${k}.svg'); }\n`;
css += '\n/* Plateaux */\n';
for (const [name, [light, dark]] of Object.entries(BOARDS)) css += `html[data-board='${name}'] { --sq-light: ${light}; --sq-dark: ${dark}; }\n`;
writeFileSync(new URL('../css/plateau.css', import.meta.url), css);
console.log('css/plateau.css écrit');
