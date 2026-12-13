import { createMap } from '../logic/map.js';

// A Floresta: mapa aberto e denso, gerado por semente. Uma trilha de terra sai da Avenida, passa pelas
// clareiras onde estão os sobreviventes e termina no acampamento. Poucas sombras, escondidas.
export const FOREST_WIDTH = 64;
export const FOREST_HEIGHT = 48;
export const FOREST_ENTRY = { x: 1, y: 23 };

const hash = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

// Tronco da trilha e dois ramais: um para a Marta (sul) e outro para o Caio (norte).
const TRAIL = [[0, 23], [10, 23], [18, 28], [30, 28], [36, 22], [46, 22], [54, 24]];
const BRANCHES = [[[18, 28], [20, 38]], [[36, 22], [34, 9]]];

// Os sobreviventes (npcs) e o acampamento do Seu Álvaro.
export const SURVIVORS = [
  { id: 'marta', x: 20, y: 39, facing: 'up', interact: 'martaTalk' },
  { id: 'caio', x: 34, y: 8, facing: 'down', interact: 'caioTalk', scale: 0.82 },
  { id: 'alvaro', x: 56, y: 24, facing: 'left', interact: 'alvaroTalk' },
];

// id, inimigo, posição. Ficam perto dos sobreviventes e no meio do caminho.
const SPAWNS = [
  ['f1', 'sombra-fraca', 14, 26], ['f2', 'sombra-carapaca', 26, 32], ['f3', 'sombra-espreitadora', 22, 36],
  ['f4', 'sombra-espreitadora', 34, 13], ['f5', 'sombra-fraca', 42, 20], ['f6', 'sentinela-da-mata', 46, 22],
];
const LOOK = { 'sentinela-da-mata': { type: 'distorted-big', w: 2 } };

function carve(grid, from, to, path) {
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  for (let s = 0; s <= steps; s++) {
    const x = Math.round(from[0] + ((to[0] - from[0]) * s) / steps);
    const y = Math.round(from[1] + ((to[1] - from[1]) * s) / steps);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const [px, py] = [x + dx, y + dy];
        if (px < 0 || py < 0 || px >= FOREST_WIDTH || py >= FOREST_HEIGHT) continue;
        grid[py][px] = 'd';
        path.add(`${px},${py}`);
      }
    }
  }
}

function buildForest() {
  const grid = Array.from({ length: FOREST_HEIGHT }, () => Array(FOREST_WIDTH).fill('g'));
  const path = new Set();
  for (let i = 1; i < TRAIL.length; i++) carve(grid, TRAIL[i - 1], TRAIL[i], path);
  for (const [a, b] of BRANCHES) carve(grid, a, b, path);
  // a clareira do acampamento: um quadrado de terra batida
  for (let y = 19; y <= 29; y++) for (let x = 50; x <= 60; x++) { grid[y][x] = 'd'; path.add(`${x},${y}`); }
  for (const [cx, cy] of [[20, 39], [34, 8]]) {
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 3; x <= cx + 3; x++) { grid[y][x] = 'd'; path.add(`${x},${y}`); }
  }

  const keep = new Set();
  const reserve = (x, y, radius) => {
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) keep.add(`${x + dx},${y + dy}`);
  };
  for (const key of path) reserve(...key.split(',').map(Number), 1);
  for (const [, , x, y] of SPAWNS) reserve(x, y, 3);
  for (const s of SURVIVORS) reserve(s.x, s.y, 2);
  const signs = [{ type: 'school-sign', x: 3, y: 25, w: 2, interact: 'forestEntrySign' }];
  for (const s of signs) for (let dx = 0; dx < 2; dx++) reserve(s.x + dx, s.y, 1);

  const taken = new Set();
  const free = (x, y) => !keep.has(`${x},${y}`) && !taken.has(`${x},${y}`);
  const objects = [];
  for (let y = 0; y < FOREST_HEIGHT - 1; y += 2) {
    for (let x = 0; x < FOREST_WIDTH - 2; x += 2) {
      const [tx, ty] = [x + Math.floor(hash(x * 5 + y * 3 + 1) * 2), y + Math.floor(hash(x + y * 9 + 2) * 2)];
      if (hash(tx * 29 + ty * 19) > 0.5 && free(tx, ty) && free(tx + 1, ty)) {
        objects.push({ type: 'tree', x: tx, y: ty, w: 2 });
        taken.add(`${tx},${ty}`);
        taken.add(`${tx + 1},${ty}`);
      }
    }
  }
  for (let y = 1; y < FOREST_HEIGHT - 1; y++) {
    for (let x = 1; x < FOREST_WIDTH - 1; x++) {
      const roll = hash(x * 13 + y * 7 + 11);
      if (roll > 0.96 && free(x, y)) { objects.push({ type: 'rock', x, y }); taken.add(`${x},${y}`); }
      else if (roll < 0.035 && free(x, y)) objects.push({ type: 'flowers', x, y, solid: false });
    }
  }

  // o acampamento: barracas, fogueira e caixas em volta do Seu Álvaro
  const camp = [
    { type: 'tent', x: 52, y: 20, w: 3, h: 2, interact: 'campTent' },
    { type: 'tent', x: 52, y: 26, w: 3, h: 2, interact: 'campTent' },
    { type: 'campfire', x: 55, y: 24, interact: 'campFire' },
    { type: 'crate', x: 58, y: 21, interact: 'campCrate' },
    { type: 'crate', x: 59, y: 21, interact: 'campCrate' },
    { type: 'crate', x: 58, y: 27, interact: 'campCrate' },
  ];

  const spawns = SPAWNS.map(([id, enemy, x, y]) => ({ ...(LOOK[enemy] ?? { type: 'distorted' }), id, enemy, monster: id, x, y, once: id === 'f6' }));

  return createMap({
    outdoor: true,
    baseGround: 'g',
    rows: grid.map((row) => row.join('')),
    objects: [...signs, ...camp, ...objects, ...spawns],
    npcs: SURVIVORS,
    doors: [7, 8, 9].map((y, i) => ({
      x: 0, y: 22 + i, targetMap: 'avenue', targetX: 58, targetY: y, facingDirection: 'left',
    })),
  });
}

export const forest = buildForest();
