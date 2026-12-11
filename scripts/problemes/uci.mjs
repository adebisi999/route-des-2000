// Pilote un moteur UCI (Stockfish natif sur le PC) depuis Node, pour générer et vérifier
// les problèmes. Hors du site : ces scripts ne sont jamais servis aux visiteurs.
//
// Moteur cherché dans cet ordre : variable STOCKFISH, outils/stockfish/stockfish*.exe.

import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function findStockfish() {
  if (process.env.STOCKFISH && existsSync(process.env.STOCKFISH)) return process.env.STOCKFISH;
  const walk = (dir) => {
    if (!existsSync(dir)) return null;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        const f = walk(p);
        if (f) return f;
      } else if (/^stockfish.*\.exe$/i.test(e.name)) return p;
    }
    return null;
  };
  const found = walk(join(root, 'outils', 'stockfish'));
  if (!found) throw new Error('Stockfish introuvable : placez-le dans outils/stockfish/ ou définissez STOCKFISH.');
  return found;
}

export class Engine {
  constructor({ threads = 4, hash = 256, path = findStockfish() } = {}) {
    this.proc = spawn(path, [], { stdio: ['pipe', 'pipe', 'inherit'] });
    this.buf = '';
    this.listeners = [];
    this.proc.stdout.on('data', (d) => {
      this.buf += d.toString();
      let i;
      while ((i = this.buf.indexOf('\n')) >= 0) {
        const line = this.buf.slice(0, i).trim();
        this.buf = this.buf.slice(i + 1);
        for (const l of [...this.listeners]) l(line);
      }
    });
    this.ready = (async () => {
      this.send('uci');
      await this.waitFor((l) => l === 'uciok');
      this.send(`setoption name Threads value ${threads}`);
      this.send(`setoption name Hash value ${hash}`);
      await this.isReady();
    })();
  }

  send(cmd) {
    this.proc.stdin.write(cmd + '\n');
  }

  waitFor(pred, onLine) {
    return new Promise((resolve) => {
      const f = (line) => {
        onLine?.(line);
        if (pred(line)) {
          this.listeners = this.listeners.filter((x) => x !== f);
          resolve(line);
        }
      };
      this.listeners.push(f);
    });
  }

  async isReady() {
    this.send('isready');
    await this.waitFor((l) => l === 'readyok');
  }

  async newGame() {
    this.send('ucinewgame');
    await this.isReady();
  }

  /**
   * Analyse une position. Renvoie les meilleures lignes (MultiPV) de la dernière profondeur :
   * [{ move, pv:[uci…], mate: N|null (du point de vue du camp au trait), cp: N|null, depth }]
   */
  async analyse(fen, { depth = 20, multipv = 3, nodes, movetime } = {}) {
    await this.ready;
    this.send(`setoption name MultiPV value ${multipv}`);
    this.send(`position fen ${fen}`);
    const lines = new Map();
    const go = ['go', depth && `depth ${depth}`, nodes && `nodes ${nodes}`, movetime && `movetime ${movetime}`].filter(Boolean).join(' ');
    this.send(go);
    const best = await this.waitFor(
      (l) => l.startsWith('bestmove'),
      (l) => {
        if (!l.startsWith('info ') || !l.includes(' pv ') || l.includes('lowerbound') || l.includes('upperbound')) return;
        const d = Number(l.match(/ depth (\d+)/)?.[1]);
        const k = Number(l.match(/ multipv (\d+)/)?.[1] ?? 1);
        const mate = l.match(/ score mate (-?\d+)/);
        const cp = l.match(/ score cp (-?\d+)/);
        const pv = l.split(' pv ')[1].trim().split(' ');
        lines.set(k, { move: pv[0], pv, mate: mate ? Number(mate[1]) : null, cp: cp ? Number(cp[1]) : null, depth: d });
      },
    );
    const out = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    if (!out.length) out.push({ move: best.split(' ')[1], pv: [best.split(' ')[1]], mate: null, cp: null, depth: 0 });
    return out;
  }

  quit() {
    this.send('quit');
  }
}

/** Score comparable (grand nombre pour un mat) du point de vue du camp au trait. */
export function scoreOf(line) {
  if (line.mate !== null) return line.mate > 0 ? 100000 - line.mate * 100 : -100000 - line.mate * 100;
  return line.cp ?? 0;
}
