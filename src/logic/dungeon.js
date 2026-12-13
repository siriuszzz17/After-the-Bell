// Masmorras geradas por semente (sem Phaser): salas, corredores e poças, sempre conexas.
// Tiles: '#' parede, '.' chão, ',' outro chão, '~' vazio/água (bloqueia).

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const key = (x, y) => `${x},${y}`;
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Busca em largura a partir de `from`; `open(tile, x, y)` diz onde se anda.
export function reachable(rows, [sx, sy], open) {
  const seen = new Set([key(sx, sy)]);
  const queue = [[sx, sy]];
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of STEPS) {
      const [nx, ny] = [x + dx, y + dy];
      const t = rows[ny]?.[nx];
      if (t === undefined || seen.has(key(nx, ny)) || !open(t, nx, ny)) continue;
      seen.add(key(nx, ny));
      queue.push([nx, ny]);
    }
  }
  return seen;
}

export const floorCells = (rows, open) =>
  rows.flatMap((row, y) => [...row].map((t, x) => [t, x, y]).filter(([t, x]) => open(t, x, y)).map(([, x]) => [x, y]));

const walk = (t) => t !== '#' && t !== '~';

// `axis`: as salas são ordenadas ao longo dele (a primeira é a entrada, a última o fundo).
export function carve({ width, height, seed, rooms = 8, min = 4, max = 8, alt = 0.35, pools = 0, axis = 'x' }) {
  const random = rng(seed);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const grid = Array.from({ length: height }, () => Array(width).fill('#'));
  const placed = [];
  for (let tries = 0; placed.length < rooms && tries < rooms * 60; tries++) {
    const w = int(min, max);
    const h = int(min, Math.max(min, max - 1));
    const x = int(2, width - w - 2);
    const y = int(2, height - h - 2);
    if (placed.some((r) => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
    placed.push({ x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2) });
  }
  placed.sort((a, b) => (axis === 'x' ? a.cx - b.cx || a.cy - b.cy : b.cy - a.cy || a.cx - b.cx));
  for (const r of placed) {
    const tile = random() < alt ? ',' : '.';
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) grid[y][x] = tile;
  }
  // corredores de dois tiles entre salas vizinhas na ordem; às vezes um atalho a mais
  const corridor = new Set();
  const dig = (x, y) => {
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const [cx, cy] = [x + dx, y + dy];
      if (cx < 1 || cy < 1 || cx > width - 2 || cy > height - 2) continue;
      if (grid[cy][cx] === '#') grid[cy][cx] = '.';
      corridor.add(key(cx, cy));
    }
  };
  const link = (a, b) => {
    const flip = random() < 0.5;
    const [mx, my] = flip ? [b.cx, a.cy] : [a.cx, b.cy];
    for (const [p, q] of [[a, { cx: mx, cy: my }], [{ cx: mx, cy: my }, b]]) {
      const [x0, x1] = [Math.min(p.cx, q.cx), Math.max(p.cx, q.cx)];
      const [y0, y1] = [Math.min(p.cy, q.cy), Math.max(p.cy, q.cy)];
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) dig(x, y);
    }
  };
  for (let i = 1; i < placed.length; i++) link(placed[i - 1], placed[i]);
  for (let i = 2; i < placed.length; i += 3) if (random() < 0.5) link(placed[i - 2], placed[i]);
  // poças (ou vazio) no miolo de algumas salas do meio; desfeitas se cortarem o caminho
  const middle = placed.slice(1, -1).filter((r) => r.w >= 5 && r.h >= 5);
  for (let n = 0; n < pools && middle.length; n++) {
    const r = middle.splice(int(0, middle.length - 1), 1)[0];
    const cells = [];
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
      for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
        if (corridor.has(key(x, y)) || (x === r.cx && y === r.cy)) continue;
        cells.push([x, y, grid[y][x]]);
        grid[y][x] = '~';
      }
    }
    const rows = grid.map((row) => row.join(''));
    const seen = reachable(rows, [placed[0].cx, placed[0].cy], walk);
    if (!floorCells(rows, walk).every(([x, y]) => seen.has(key(x, y)))) for (const [x, y, t] of cells) grid[y][x] = t;
  }
  return { rows: grid.map((row) => row.join('')), rooms: placed };
}

// `n` lugares para objetos de 1 tile: miolo de sala (os oito vizinhos são chão) e longe uns dos outros,
// então nenhum deles fecha passagem. `avoid`: pontos que precisam ficar livres em volta.
export function freeSpots(rows, n, seed, avoid = [], open = walk) {
  const random = rng(seed);
  const near = (a, b, d) => Math.abs(a[0] - b[0]) <= d && Math.abs(a[1] - b[1]) <= d;
  const inner = floorCells(rows, open).filter(([x, y]) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!open(rows[y + dy]?.[x + dx] ?? '#', x + dx, y + dy)) return false;
    return !avoid.some((p) => near(p, [x, y], 1));
  });
  for (let i = inner.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [inner[i], inner[j]] = [inner[j], inner[i]];
  }
  const chosen = [];
  for (const spot of inner) {
    if (chosen.length === n) break;
    if (!chosen.some((c) => near(c, spot, 1))) chosen.push(spot);
  }
  return chosen;
}
