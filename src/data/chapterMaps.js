import { createMap } from '../logic/map.js';

// Os mapas do capítulo 2. Os que são cenário fixo ficam aqui; o que muda com a história
// (portas, gato, moradores acordados) é resolvido em data/aftermath.js e data/square.js.
const room = (w, h) => ['#'.repeat(w), '#'.repeat(w), ...Array(h - 3).fill(`#${'.'.repeat(w - 2)}#`), '#'.repeat(w)];

// A casa do Zack e do Davi (a casa azul da rua).
export const zackhouse = createMap({
  floor: 'wood',
  wall: 'wallpaper-yellow',
  rows: room(14, 10),
  objects: [
    { type: 'window', x: 3, y: 1, w: 2, solid: false },
    { type: 'kid-drawings', x: 8, y: 1, w: 2, solid: false, interact: 'daviDrawings' },
    { type: 'sofa-mom', x: 1, y: 2, w: 3, interact: 'zackMom' },
    { type: 'tv-static', x: 6, y: 2, w: 2, interact: 'tv' },
    { type: 'shelf', x: 10, y: 2, w: 2, interact: 'zackToys' },
    { type: 'fridge', x: 12, y: 2, interact: 'zackFridge' },
    { type: 'rug-blue', x: 4, y: 4, w: 4, h: 2, solid: false },
    { type: 'chair-left', x: 4, y: 5 },
    { type: 'table', x: 5, y: 5, w: 3, h: 2, interact: 'zackTable' },
    { type: 'chair-right', x: 8, y: 5 },
    { type: 'plant', x: 1, y: 8 },
    { type: 'plant', x: 12, y: 8 },
  ],
  npcs: [{ id: 'davi', x: 10, y: 5, facing: 'left', interact: 'daviTalk', scale: 0.82 }],
  doors: [{ x: 6, y: 9, targetMap: 'street', targetX: 12, targetY: 6, facingDirection: 'down' }],
});

// A casa da Vó Nina, onde a Emy mora (a casa verde da rua).
export const emyhouse = createMap({
  floor: 'wood',
  wall: 'wallpaper-blue',
  rows: room(12, 9),
  objects: [
    { type: 'window', x: 3, y: 1, w: 2, solid: false },
    { type: 'family-photo', x: 6, y: 1, solid: false, interact: 'ninaPhoto' },
    { type: 'desk', x: 1, y: 2, w: 2, interact: 'ninaNotebook' },
    { type: 'desk', x: 4, y: 2, w: 2, interact: 'ninaSewing' },
    { type: 'bed-nina', x: 8, y: 2, w: 2, h: 3, interact: 'ninaBed' },
    { type: 'rug-blue', x: 3, y: 4, w: 4, h: 2, solid: false },
    { type: 'counter', x: 10, y: 6, interact: 'ninaTea' },
    { type: 'plant', x: 1, y: 6 },
  ],
  doors: [{ x: 5, y: 8, targetMap: 'street', targetX: 25, targetY: 6, facingDirection: 'down' }],
});

// Por dentro da torre do relógio: engrenagens, o pêndulo preso e o sino.
export const clocktower = createMap({
  floor: 'hall',
  wall: 'wallpaper-green',
  rows: room(10, 10),
  objects: [
    { type: 'window', x: 3, y: 1, w: 2, solid: false, interact: 'towerWindow' },
    { type: 'gear', x: 1, y: 2, w: 2, h: 2, interact: 'towerGear' },
    { type: 'pendulum', x: 4, y: 2, w: 2, h: 4, interact: 'pendulum' },
    { type: 'tower-bell', x: 7, y: 2, w: 2, h: 2, interact: 'towerBell' },
    { type: 'rug-blue', x: 3, y: 6, w: 4, h: 2, solid: false },
    { type: 'desk', x: 1, y: 6, w: 2, interact: 'towerDesk' },
    { type: 'gear', x: 7, y: 5, w: 2, h: 2, interact: 'towerGear' },
  ],
  doors: [
    { x: 4, y: 9, targetMap: 'square', targetX: 13, targetY: 6, facingDirection: 'down' },
    { x: 5, y: 9, targetMap: 'square', targetX: 14, targetY: 6, facingDirection: 'down' },
  ],
});

// A passagem entre a rua e a praça: a mesma faixa de pedra nos dois mapas. Na rua ela
// continua a estrada que desce ao sul; na praça ela chega pelo norte, entre a torre e a padaria.
export const GATE = { x: 16, w: 4, streetX: 17 };

// A Praça do Relógio. p: pedra da praça, s: calçada, g: grama.
function squareRows() {
  const [w, h] = [30, 20];
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      const inside = x >= 3 && x <= 26 && y >= 2 && y <= 17;
      // A estrada da rua entra pelo norte, desce e vira para o leste, até a Avenida.
      const north = x >= GATE.x && x < GATE.x + GATE.w;
      const east = y >= 8 && y <= 10 && x >= GATE.x;
      if (north && y >= 11 && y <= 12) return 'p';
      if (north && y === 7) return 'y';
      if ((north && y <= 10) || east) return 'r';
      // calçada dos dois lados do asfalto
      if (inside && ((x === GATE.x - 1 || x === GATE.x + GATE.w) && y <= 7)) return 's';
      if (inside && x >= GATE.x - 1 && (y === 7 || y === 11)) return 's';
      if (inside && x === GATE.x - 1 && y <= 11) return 's';
      if (!inside) return 'g';
      const edge = x === 3 || x === 26 || y === 2 || y === 17;
      return edge ? 's' : 'p';
    }).join(''));
}

const FALLEN_IN_SQUARE = [
  ['adult-a', 9, 11], ['adult-b', 22, 13], ['mate-b', 17, 5], ['adult-a', 5, 14],
];

export const square = createMap({
  outdoor: true,
  rows: squareRows(),
  labels: [{ text: 'PADARIA', x: 23, y: 3.1 }],
  objects: [
    { type: 'clock-tower', x: 12, y: 0, w: 4, h: 6, interact: 'clockFace' },
    { type: 'bakery', x: 20, y: 2, w: 6, h: 4, interact: 'bakery' },
    { type: 'fountain', x: 13, y: 9, w: 4, h: 3, interact: 'fountain' },
    { type: 'market-stall', x: 6, y: 13, w: 3, h: 2, interact: 'stall' },
    { type: 'market-stall', x: 20, y: 13, w: 3, h: 2, interact: 'stall' },
    { type: 'bench', x: 7, y: 6, w: 2, interact: 'squareBench' },
    { type: 'bench', x: 21, y: 12, w: 2, interact: 'squareBench' },
    ...[[6, 3], [24, 12], [6, 16], [24, 16]].map(([x, y]) => ({ type: 'lamppost', x, y })),
    ...[[0, 4], [27, 11], [0, 13], [27, 3]].map(([x, y]) => ({ type: 'tree', x, y, w: 2 })),
    ...[[1, 8], [10, 4], [18, 16], [26, 12]].map(([x, y]) => ({ type: 'flowers', x, y, solid: false })),
    ...FALLEN_IN_SQUARE.map(([who, x, y]) => ({ type: `fallen-${who}`, x, y, w: 2, interact: 'squareFallen' })),
    { type: 'cat', x: 11, y: 8, interact: 'cat' },
    { type: 'school-sign', x: 27, y: 6, w: 2, interact: 'avenueGateSign' },
    { type: 'school-sign', x: 11, y: 6, w: 2, interact: 'shelterBoard' },
    // A barricada da praça: o último abrigo. Marcas de garra e tambores de fogo nos portões.
    { type: 'barricade', x: 27, y: 12, w: 2 },
    { type: 'barricade', x: 20, y: 1, w: 2 },
    { type: 'barricade', x: 7, y: 2, w: 2 },
    ...[[26, 7], [26, 11], [15, 2], [20, 3]].map(([x, y]) => ({ type: 'fire-barrel', x, y })),
    ...[[4, 7], [3, 16]].map(([x, y]) => ({ type: 'rubble', x, y })),
    // O acampamento de quem ficou: lona, fogo e o que sobrou de comida.
    { type: 'tent', x: 3, y: 10, w: 3, h: 2 },
    { type: 'tent', x: 3, y: 13, w: 3, h: 2 },
    { type: 'campfire', x: 7, y: 11 },
    ...[[6, 9], [7, 9], [3, 8]].map(([x, y]) => ({ type: 'crate', x, y })),
    ...[[9, 16], [15, 16], [24, 6]].map(([x, y]) => ({ type: 'bush', x, y })),
  ],
  doors: [
    ...Array.from({ length: GATE.w }, (_, i) => ({ x: GATE.x + i, y: 0, targetMap: 'street', targetX: GATE.streetX + i, targetY: 13, facingDirection: 'up' })),
    ...[8, 9, 10].map((y, i) => ({ x: 29, y, targetMap: 'avenue', targetX: 1, targetY: 7 + i, facingDirection: 'right', requires: ['ch4Open'] })),
    { x: 13, y: 5, targetMap: 'clocktower', targetX: 4, targetY: 8, facingDirection: 'up' },
    { x: 14, y: 5, targetMap: 'clocktower', targetX: 5, targetY: 8, facingDirection: 'up' },
  ],
});

// Quem está na praça e quando.
export const SQUARE_NPCS = {
  asleep: [{ id: 'tomas', x: 11, y: 12, facing: 'right', interact: 'tomasTalk' }],
  awake: [
    { id: 'tomas', x: 11, y: 12, facing: 'right', interact: 'tomasTalk' },
    { id: 'helena', x: 17, y: 12, facing: 'left', interact: 'helenaTalk' },
    { id: 'orlando', x: 22, y: 7, facing: 'down', interact: 'orlandoTalk' },
    { id: 'bia', x: 9, y: 8, facing: 'right', interact: 'biaTalk' },
  ],
};

// O telhado da escola (capítulo 3): concreto, o sino rachado e o cristal deixado em cima da marca.
function roofRows() {
  const [w, h] = [14, 10];
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => (x === 0 || x === w - 1 || y === 0 || y === h - 1 ? 's' : 'p')).join(''));
}

export const schoolroof = createMap({
  outdoor: true,
  rows: roofRows(),
  objects: [
    ...[0, 2, 4, 6, 8, 10, 12].map((x) => ({ type: 'fence', x, y: 0, w: 2 })),
    { type: 'tower-bell', x: 2, y: 1, w: 2, h: 2, interact: 'roofBell' },
    { type: 'gear', x: 9, y: 1, w: 2, h: 2, interact: 'roofVent' },
    { type: 'bell-scorch', x: 6, y: 4, w: 2, h: 2, solid: false, interact: 'roofScorch' },
    { type: 'crystal-cyan', x: 6, y: 5, interact: 'roofCrystal' },
  ],
  npcs: [
    { id: 'zack', x: 3, y: 6, facing: 'right', interact: 'zackRoof' },
    { id: 'emy', x: 10, y: 6, facing: 'left', interact: 'emyRoof' },
  ],
  doors: [
    { x: 6, y: 9, targetMap: 'street', targetX: 34, targetY: 6, facingDirection: 'down' },
    { x: 7, y: 9, targetMap: 'street', targetX: 35, targetY: 6, facingDirection: 'down' },
  ],
});
