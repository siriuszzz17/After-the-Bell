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

// A Praça do Relógio, o abrigo de quem ficou. p: pedra da praça, s: calçada, g: grama, m: passeio de lajes, o: o anel da pedra.
// O eixo desce da porta da torre até a pedra. Fonte e acampamento a oeste, feira e oficina a leste, padaria e depósito
// ao norte; ao sul, a horta, a cozinha e as moradias. `level` é quando cada coisa aparece (logic/shelterGrowth.js).
export const SQUARE_SIZE = { w: 44, h: 34 };
export const STONE_AT = { x: 11, y: 13 };
const RING = [8, 11, 12, 8]; // x, y, w, h
const BEDS = [[3, 3, 3, 3], [9, 3, 3, 2], [3, 21, 13, 10], [24, 11, 6, 1], [31, 2, 6, 2], [38, 21, 3, 10], [17, 29, 9, 2]];
const within = (x, y, [bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh;

function squareRows() {
  const { w, h } = SQUARE_SIZE;
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      const inside = x >= 3 && x <= w - 4 && y >= 2 && y <= h - 3;
      // A estrada da rua entra pelo norte, desce e vira para o leste, até a Avenida.
      const north = x >= GATE.x && x < GATE.x + GATE.w;
      const east = y >= 8 && y <= 10 && x >= GATE.x;
      if (north && y === 7) return 'y';
      if ((north && y <= 10) || east) return 'r';
      // calçada dos dois lados do asfalto
      if (inside && ((x === GATE.x - 1 || x === GATE.x + GATE.w) && y <= 7)) return 's';
      if (inside && x >= GATE.x - 1 && (y === 7 || y === 11)) return 's';
      if (inside && x === GATE.x - 1 && y <= 11) return 's';
      if (!inside) return 'g';
      // os passeios: o eixo que desce e a travessa do sul
      if (x >= 13 && x <= 14 && y >= 6) return within(x, y, RING) ? 'o' : 'm';
      if (within(x, y, RING)) return 'o';
      if ((y === 19 || y === 20) && x >= 4 && x <= w - 5) return 'm';
      if (BEDS.some((bed) => within(x, y, bed))) return 'g';
      const edge = x === 3 || x === w - 4 || y === 2 || y === h - 3;
      return edge ? 's' : 'p';
    }).join(''));
}

const FALLEN_IN_SQUARE = [
  ['adult-a', 6, 11], ['adult-b', 21, 16], ['mate-b', 10, 6], ['adult-a', 3, 11],
];
const at = (type, list, more = {}) => list.map(([x, y]) => ({ type, x, y, ...more }));
// canteiros: três colunas por quatro fileiras; as duas de baixo abrem depois do resgate
const plots = [22, 24, 26, 28].flatMap((y, row) => [4, 7, 10].map((x, col) => ({
  type: 'plot-0', id: `plot-${row * 3 + col}`, x, y, w: 2, interact: 'gardenPlot', level: row < 2 ? 2 : 3,
})));

export const square = createMap({
  outdoor: true,
  rows: squareRows(),
  labels: [{ text: 'PADARIA', x: 23, y: 3.1 }],
  objects: [
    { type: 'clock-tower', x: 12, y: 0, w: 4, h: 6, interact: 'clockFace' },
    { type: 'bakery', x: 20, y: 2, w: 6, h: 4, interact: 'bakery' },
    // O coração da praça: a pedra, com quatro postes e dois bancos virados para ela.
    { type: 'stone-0', id: 'bell-stone', x: STONE_AT.x, y: STONE_AT.y, w: 6, h: 3, interact: 'bellStone' },
    ...at('lamppost', [[8, 11], [19, 11], [8, 18], [19, 18]]),
    ...at('bench', [[10, 18], [16, 18]], { w: 2, interact: 'squareBench' }),
    // Oeste: a fonte e, abaixo dela, o acampamento de quem ficou.
    { type: 'fountain', x: 5, y: 7, w: 4, h: 3, interact: 'fountain' },
    ...at('bench', [[6, 5]], { w: 2, interact: 'squareBench' }),
    ...at('tent', [[3, 13], [3, 16]], { w: 3, h: 2, level: 1 }),
    { type: 'campfire', x: 6, y: 15, level: 1 },
    ...at('crate', [[6, 13], [7, 13], [6, 17]], { level: 1 }),
    // Leste: a feira, a enfermaria e a oficina.
    ...at('market-stall', [[23, 13], [27, 13]], { w: 3, h: 2, interact: 'stall' }),
    { type: 'med-tent', x: 32, y: 13, w: 4, h: 3, interact: 'medTent', level: 2 },
    ...at('sacks', [[30, 14], [36, 15]], { interact: 'sacks', level: 2 }),
    { type: 'workbench', x: 24, y: 17, w: 3, interact: 'workbench', level: 2 },
    ...at('woodpile', [[28, 17], [31, 17]], { w: 2, interact: 'woodpile', level: 2 }),
    // Norte: o depósito e, por fim, a torre de vigia.
    ...at('crate', [[28, 4], [29, 4], [30, 4], [28, 5]], { level: 2 }),
    ...at('water-barrel', [[32, 4], [33, 4]], { level: 2 }),
    { type: 'watchtower', x: 37, y: 2, w: 3, h: 4, interact: 'watchtower', level: 4 },
    // Sul: a horta.
    ...plots,
    { type: 'well', x: 14, y: 23, w: 2, h: 2, interact: 'well', level: 2 },
    { type: 'scarecrow', x: 12, y: 29, interact: 'scarecrow', level: 2 },
    ...at('water-barrel', [[13, 22]], { level: 2 }),
    ...at('fence', [[3, 30], [5, 30], [7, 30], [9, 30]], { w: 2, level: 2 }),
    // A cozinha comum: mesa comprida, fogo e mantimentos.
    { type: 'long-table', x: 19, y: 23, w: 4, h: 2, interact: 'longTable', level: 2 },
    { type: 'campfire', x: 20, y: 27, level: 2 },
    ...at('sacks', [[24, 27]], { interact: 'sacks', level: 2 }),
    // As moradias: barracos de madeira e varal.
    ...at('shack', [[27, 22], [32, 22]], { w: 4, h: 3, interact: 'shack', level: 3 }),
    ...at('shack', [[27, 27], [32, 27]], { w: 4, h: 3, interact: 'shack', level: 4 }),
    { type: 'clothesline', x: 36, y: 25, w: 3, interact: 'clothesline', level: 3 },
    // A paliçada do sul, quando o abrigo vira fortaleza.
    ...at('barricade', [[17, 31], [21, 31], [27, 31], [33, 31]], { w: 2, level: 4 }),
    ...at('lantern', [[12, 20], [15, 20], [26, 20], [36, 20]], { level: 3 }),
    // Verde: árvores nas quinas, canteiros floridos.
    ...at('tree', [[0, 3], [0, 8], [0, 13], [0, 20], [0, 27], [42, 3], [42, 13], [42, 20], [42, 27], [3, 3], [10, 3], [39, 23], [39, 28]], { w: 2 }),
    ...at('bush', [[5, 5], [9, 4], [4, 32], [9, 32], [20, 30], [25, 11], [35, 3], [41, 17]]),
    ...at('flowers', [[4, 5], [3, 5], [11, 4], [15, 32], [18, 30], [23, 30], [28, 11], [33, 3]], { solid: false }),
    ...FALLEN_IN_SQUARE.map(([who, x, y]) => ({ type: `fallen-${who}`, x, y, w: 2, interact: 'squareFallen' })),
    { type: 'cat', x: 11, y: 8, interact: 'cat' },
    // o mural de pedidos: as missões de quem mora na praça (data/missions.js)
    { type: 'mission-board', x: 27, y: 6, w: 2, interact: 'missionBoard', level: 1 },
    { type: 'school-sign', x: 41, y: 6, w: 2, interact: 'avenueGateSign' },
    // A barricada da praça: o último abrigo. Marcas de garra e tambores de fogo nos portões.
    ...at('barricade', [[40, 12], [20, 6]], { w: 2 }),
    ...at('fire-barrel', [[40, 7], [40, 11], [11, 2], [19, 6]]),
    ...at('rubble', [[25, 6], [3, 9]]),
  ],
  doors: [
    ...Array.from({ length: GATE.w }, (_, i) => ({ x: GATE.x + i, y: 0, targetMap: 'street', targetX: GATE.streetX + i, targetY: 13, facingDirection: 'up' })),
    ...[8, 9, 10].map((y, i) => ({ x: SQUARE_SIZE.w - 1, y, targetMap: 'avenue', targetX: 1, targetY: 7 + i, facingDirection: 'right', requires: ['ch4Open'] })),
    { x: 13, y: 5, targetMap: 'clocktower', targetX: 4, targetY: 8, facingDirection: 'up' },
    { x: 14, y: 5, targetMap: 'clocktower', targetX: 5, targetY: 8, facingDirection: 'up' },
  ],
});

// Quem está na praça e quando.
export const SQUARE_NPCS = {
  asleep: [{ id: 'tomas', x: 9, y: 13, facing: 'right', interact: 'tomasTalk' }],
  awake: [
    { id: 'tomas', x: 9, y: 13, facing: 'right', interact: 'tomasTalk' },
    { id: 'helena', x: 21, y: 13, facing: 'left', interact: 'helenaTalk' },
    { id: 'orlando', x: 25, y: 18, facing: 'up', interact: 'orlandoTalk' },
    { id: 'bia', x: 9, y: 9, facing: 'right', interact: 'biaTalk' },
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
