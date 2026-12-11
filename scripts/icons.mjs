// Génère les icônes PNG de l'appli (dessin propre au projet) : un cavalier d'échecs vert
// stylisé sur fond sombre. Aucun fichier d'un autre site. Usage : node scripts/icons.mjs
//   apple-touch-icon.png (180), icon-192.png, icon-512.png, icon-maskable-512.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

function crc32(buf) {
  let crc = ~0;
  for (const b of buf) {
    let c = (crc ^ b) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return ~crc >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      // 3 × 3 sous-échantillons par pixel : bords lisses
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          const c = pixel((x + (i + 0.5) / 3) / size, (y + (j + 0.5) / 3) / size);
          r += c[0]; g += c[1]; b += c[2];
        }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = r / 9; raw[o + 1] = g / 9; raw[o + 2] = b / 9;
    }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const BG = [38, 36, 33]; // #262421
const GREEN = [129, 182, 76]; // #81b64c

// Le cavalier, tourné vers la gauche, en coordonnées 0 à 1 (dessiné à la main pour ce projet).
const KNIGHT = [
  [0.3, 0.72], [0.33, 0.6], [0.4, 0.5], [0.44, 0.42], [0.37, 0.38], [0.29, 0.45], [0.2, 0.46], [0.18, 0.4],
  [0.27, 0.27], [0.36, 0.2], [0.4, 0.1], [0.47, 0.17], [0.52, 0.14], [0.55, 0.22], [0.66, 0.29], [0.73, 0.44],
  [0.75, 0.6], [0.74, 0.72],
];
const BASE = [[0.25, 0.74], [0.79, 0.74], [0.79, 0.83], [0.25, 0.83]];

function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** scale < 1 : le dessin rétrécit autour du centre (version « maskable » : marge de sécurité). */
const logo = (scale) => (px, py) => {
  const x = (px - 0.5) / scale + 0.5 - 0.02;
  const y = (py - 0.5) / scale + 0.5;
  if (Math.hypot(x - 0.44, y - 0.31) < 0.024) return BG; // l'œil
  if (inside(KNIGHT, x, y) || inside(BASE, x, y)) return GREEN;
  return BG;
};

const dir = new URL('../icons/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('apple-touch-icon.png', dir), png(180, logo(1)));
writeFileSync(new URL('icon-192.png', dir), png(192, logo(1)));
writeFileSync(new URL('icon-512.png', dir), png(512, logo(1)));
writeFileSync(new URL('icon-maskable-512.png', dir), png(512, logo(0.72)));
console.log('icônes générées');
