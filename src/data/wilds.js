import { createMap } from '../logic/map.js';
import { ZONE_OPEN } from './dungeons.js';

// A fenda no chão, a sudoeste: leva ao Bosque de Vidro e, dali, às outras zonas que vieram com a fenda.
export const RIFT_GATE = { x: 4, y: 20 };

// Os Campos da Fenda: um mapa aberto, gerado por semente para sair igual a cada execução.
// Do leste (entrada, perto da cidade) para o oeste (a fenda), cada zona é mais perigosa.
export const WIDTH = 64;
export const HEIGHT = 44;

const hash = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

// Pontos da trilha de terra, da entrada até a casa do velho.
const TRAIL = [[63, 31], [54, 31], [48, 27], [40, 27], [36, 19], [28, 19], [24, 13], [16, 11], [8, 9]];

// id, inimigo, posição e (opcional) o Eco que guardam. Poucas sombras, longe umas das outras:
// é preciso explorar para achá-las, e elas só aparecem quando o jogador chega perto.
const SPAWNS = [
  // campos
  ['r1', 'sombra-fraca', 50, 22], ['r2', 'sombra-fraca', 44, 38],
  // mata escura
  ['r3', 'sombra-fraca', 34, 10], ['r4', 'sombra-fraca', 22, 22], ['r6', 'sombra-densa', 38, 28],
  // terra rachada, perto da fenda
  ['r5', 'sombra-fraca', 14, 24], ['r7', 'sombra-densa', 24, 8], ['r8', 'sombra-densa', 18, 14],
  // os guardas dos três Ecos
  ['g1', 'sombra-densa', 46, 32, 'echo1'], ['g2', 'sombra-densa', 30, 16, 'echo2'], ['g3', 'sombra-densa', 16, 30, 'echo3'],
  // a missão difícil, longe de tudo
  ['elite', 'sombra-ancestral', 8, 34],
];

// As pedras onde a fenda deixou memórias.
const ECHO_STONES = [
  { type: 'echo-stone', x: 48, y: 34, interact: 'echo1' },
  { type: 'echo-stone', x: 30, y: 13, interact: 'echo2' },
  { type: 'echo-stone', x: 14, y: 32, interact: 'echo3' },
];

const ENEMY_LOOK = {
  'sombra-fraca': { type: 'distorted' },
  'sombra-densa': { type: 'distorted' },
  'sombra-ancestral': { type: 'distorted-big', w: 2 },
};

function carveTrail(grid) {
  const path = new Set();
  for (let i = 1; i < TRAIL.length; i++) {
    const [x0, y0] = TRAIL[i - 1];
    const [x1, y1] = TRAIL[i];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const [px, py] = [x + dx, y + dy];
          if (px < 0 || py < 0 || px >= WIDTH || py >= HEIGHT) continue;
          grid[py][px] = 'd';
          path.add(`${px},${py}`);
        }
      }
    }
  }
  return path;
}

function buildWilds() {
  const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('g'));
  const path = carveTrail(grid);
  // o caminho até o arco, que sai da porta do velho
  for (let y = 5; y <= 10; y++) for (const x of [2, 3]) grid[y][x] = 'd';
  for (let x = 4; x <= 7; x++) for (const y of [9, 10]) grid[y][x] = 'd';

  // Terra rachada ao redor da fenda, a oeste.
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < 30; x++) {
      const near = Math.max(0, 30 - x) / 30;
      if (grid[y][x] !== 'd' && hash(x * 7 + y * 13) < 0.1 + near * (y < 24 ? 0.4 : 0.15)) grid[y][x] = 'c';
    }
  }

  // Tiles onde nunca nasce árvore: a trilha, os inimigos, as portas, a casa e as placas.
  const keep = new Set();
  const reserve = (x, y, radius) => {
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) keep.add(`${x + dx},${y + dy}`);
  };
  for (const key of path) reserve(...key.split(',').map(Number), 2);
  for (const [, , x, y] of SPAWNS) reserve(x, y, 3);
  for (const stone of ECHO_STONES) reserve(stone.x, stone.y, 2);
  reserve(8, 8, 2);
  for (let x = 4; x <= 12; x++) for (let y = 3; y <= 8; y++) keep.add(`${x},${y}`);
  for (let x = 0; x < 12; x++) for (let y = 0; y < 4; y++) keep.add(`${x},${y}`); // a fenda
  for (let x = 0; x <= 4; x++) for (let y = 3; y <= 11; y++) keep.add(`${x},${y}`); // a entrada do Salão do Sino
  reserve(RIFT_GATE.x, RIFT_GATE.y + 1, 2); // a passagem para as zonas da fenda

  const signs = [
    { type: 'school-sign', x: 59, y: 28, w: 2, interact: 'wildSign' },
    { type: 'school-sign', x: 32, y: 16, w: 2, interact: 'wildSignDeep' },
  ];
  for (const sign of signs) for (let dx = 0; dx < 2; dx++) reserve(sign.x + dx, sign.y, 1);

  const taken = new Set();
  const free = (x, y) => !keep.has(`${x},${y}`) && !taken.has(`${x},${y}`);
  const objects = [];
  const place = (object, tiles) => {
    objects.push(object);
    for (const tile of tiles) taken.add(tile);
  };

  for (let y = 0; y < HEIGHT - 1; y += 2) {
    for (let x = 0; x < WIDTH - 2; x += 2) {
      const [tx, ty] = [x + Math.floor(hash(x * 5 + y * 3) * 2), y + Math.floor(hash(x + y * 9) * 2)];
      const density = tx >= 44 ? 0.82 : tx >= 24 ? 0.7 : 0.62;
      if (hash(tx * 31 + ty * 17) > density && free(tx, ty) && free(tx + 1, ty)) {
        place({ type: 'tree', x: tx, y: ty, w: 2 }, [`${tx},${ty}`, `${tx + 1},${ty}`]);
      }
    }
  }
  for (let y = 1; y < HEIGHT - 1; y++) {
    for (let x = 1; x < WIDTH - 1; x++) {
      const roll = hash(x * 13 + y * 7 + 5);
      if (roll > 0.955 && free(x, y)) place({ type: 'rock', x, y }, [`${x},${y}`]);
      else if (roll < 0.04 && x >= 40 && free(x, y)) place({ type: 'flowers', x, y, solid: false }, []);
    }
  }

  const spawns = SPAWNS.map(([id, enemy, x, y, guard]) => {
    const look = ENEMY_LOOK[enemy];
    return { ...look, id, enemy, monster: id, x, y, once: id === 'elite', ...(guard && { guard }) };
  });

  return createMap({
    outdoor: true,
    baseGround: 'g',
    rows: grid.map((row) => row.join('')),
    objects: [
      { type: 'fissure', x: 1, y: 1, w: 8, h: 3, solid: false },
      { type: 'house-elder', x: 6, y: 4, w: 5, h: 4 },
      // A entrada do Salão do Sino, sob a fenda: abre depois que Nobilis volta (Parte 2).
      { type: 'bell-arch', x: 1, y: 3, w: 4, h: 2 },
      {
        type: 'passage', id: 'pass-wilds-glass', ...RIFT_GATE, interact: 'passage', toMap: 'glass', toPass: 'pass-glass-back',
        say: 'Uma rachadura no chão, larga como uma porta. Lá embaixo, alguma coisa brilha como vidro.',
        need: ZONE_OPEN.glass, hint: [{ text: 'Um vento frio sai da rachadura. Ainda não. A praça precisa de você de pé primeiro.' }],
      },
      ...signs,
      ...ECHO_STONES,
      ...objects,
      ...spawns,
    ],
    doors: [
      { x: 8, y: 7, targetMap: 'elderhouse', targetX: 4, targetY: 6, facingDirection: 'up' },
      ...[2, 3].map((x, i) => ({ x, y: 4, targetMap: 'bellhall', targetX: 7 + i, targetY: 11, facingDirection: 'up', requires: ['awakened'], need: (s) => s.seen.includes('beat:clara'), hint: [{ speaker: 'Você', text: '{preocupado}Ainda não. Tem coisa do outro lado que precisa ser dita antes.' }] })),
      ...[7, 8, 9].map((row, i) => ({
        x: WIDTH - 1, y: 30 + i, targetMap: 'street', targetX: 1, targetY: row, facingDirection: 'right',
      })),
    ],
  });
}

export const WILDS_ENTRY = { x: WIDTH - 2, y: 31 };
export const wilds = buildWilds();
