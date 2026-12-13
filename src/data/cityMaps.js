import { SPOTS } from './shelter.js';
import { createMap } from '../logic/map.js';

// A cidade ampliada do capítulo 4: a Avenida (que sai da praça para o leste), o Mercado e o Posto de Saúde.
// A Avenida termina numa trilha que entra na Floresta (data/forest.js).
const room = (w, h) => ['#'.repeat(w), '#'.repeat(w), ...Array(h - 3).fill(`#${'.'.repeat(w - 2)}#`), '#'.repeat(w)];

export const AVENUE_WIDTH = 60;
export const AVENUE_HEIGHT = 14;
// A porta da praça (x 29) e as da Avenida (x 0) se encaixam linha a linha.
export const GATE_ROWS = [8, 9, 10];

// s: calçada, r: asfalto, z: faixa de pedestres, d: trilha de terra (rumo à floresta), g: grama.
function avenueRows() {
  const grass = 'g'.repeat(AVENUE_WIDTH);
  // o asfalto da praça segue reto; há faixas em frente ao Mercado e ao Posto, e a terra começa no fim
  const road = Array.from({ length: AVENUE_WIDTH - 3 }, (_, x) => ([15, 16, 33, 34].includes(x) ? 'z' : 'r')).join('') + 'ddd';
  const walk = 's'.repeat(AVENUE_WIDTH - 3) + 'ddd';
  // a trilha que sobe para o Bairro Norte, entre o Posto e as casas
  const north = grass.slice(0, 39) + 'dd' + grass.slice(41);
  return [...Array(6).fill(north), walk, road, road, road, walk, ...Array(3).fill(grass)];
}

const fallen = (type, x, y) => ({ type, x, y, w: 2, interact: 'avenueFallen' });

// Sombras que patrulham a cidade: a rua não é segura. Voltam toda vez que o herói sai da praça.
// `needs` é o que a história precisa ter para elas existirem (logic/world.js).
const patrol = (id, enemy, x, y, needs) => ({ type: 'distorted', id, enemy, monster: id, x, y, patrol: true, needs });
export const AVENUE_PATROL = [
  patrol('av1', 'sombra-fraca', 6, 9, 'ch4Open'),
  patrol('av2', 'sombra-espreitadora', 13, 8, 'ch4Open'),
  patrol('av3', 'sombra-densa', 20, 9, 'ch4Open'),
  patrol('av4', 'sombra-carapaca', 31, 8, 'ch4Open'),
  patrol('av5', 'sombra-espreitadora', 42, 9, 'ch4Open'),
  patrol('av6', 'sombra-carapaca', 51, 8, 'ch4Open'),
];

export const avenue = createMap({
  outdoor: true,
  rows: avenueRows(),
  labels: [{ text: 'MERCADO', x: 15.1, y: 3 }, { text: 'POSTO DE SAÚDE', x: 32.3, y: 3 }, { text: 'BAIRRO NORTE', x: 40, y: 0.6 }],
  objects: [
    // fachadas: casas, o Mercado (porta em 15 e 16) e o Posto de Saúde (porta em 33 e 34)
    { type: 'house-green', x: 2, y: 2, w: 6, h: 4 },
    { type: 'house-blue', x: 22, y: 2, w: 6, h: 4 },
    { type: 'market', x: 12, y: 2, w: 8, h: 4 },
    { type: 'clinic', x: 30, y: 2, w: 8, h: 4 },
    { type: 'house-home', x: 42, y: 2, w: 6, h: 4 },
    { type: 'house-green', x: 50, y: 2, w: 6, h: 4 },
    ...[15, 16, 33, 34].map((x) => ({ type: 'path', x, y: 6, solid: false })),
    ...[1, 8, 20, 29, 41, 49, 57].map((x) => ({ type: 'bush', x, y: 6 })),
    ...[5, 18, 31, 44, 56].map((x) => ({ type: 'lamppost', x, y: 10 })),
    ...[[3, 11], [11, 11], [25, 11], [35, 11], [47, 11], [54, 11]].map(([x, y]) => ({ type: 'tree', x, y, w: 2 })),
    ...Array.from({ length: 6 }, (_, i) => ({ type: 'fence', x: 6 + i * 2, y: 13, w: 2 })),
    ...Array.from({ length: 6 }, (_, i) => ({ type: 'fence', x: 40 + i * 2, y: 13, w: 2 })),
    // O fim do mundo: barricadas meio caídas, entulho e tambores com fogo
    { type: 'barricade', x: 4, y: 7, w: 2 },
    { type: 'barricade', x: 23, y: 9, w: 2 },
    { type: 'barricade', x: 48, y: 7, w: 2 },
    ...[[11, 9], [29, 8], [37, 9], [44, 7], [52, 9]].map(([x, y]) => ({ type: 'rubble', x, y })),
    ...[[7, 7], [22, 7], [34, 7], [55, 7]].map(([x, y]) => ({ type: 'fire-barrel', x, y })),
    { type: 'bench', x: 24, y: 10, w: 2, interact: 'bench' },
    { type: 'cart', x: 28, y: 11, w: 2, interact: 'avenueCart' },
    { type: 'car-red', x: 13, y: 10, w: 2, h: 3 },
    { type: 'school-sign', x: 3, y: 10, w: 2, interact: 'avenueSign' },
    { type: 'school-sign', x: 52, y: 10, w: 2, interact: 'forestSign' },
    ...AVENUE_PATROL,
    ...SPOTS.map(({ id, type, x, y }) => ({ type, x, y, interact: id })),
    fallen('fallen-adult-a', 9, 8),
    fallen('fallen-adult-b', 26, 9),
    fallen('fallen-mate-b', 38, 8),
    fallen('fallen-adult-a', 46, 9),
  ],
  doors: [
    ...GATE_ROWS.map((y, i) => ({ x: 0, y: 7 + i, targetMap: 'square', targetX: 42, targetY: y, facingDirection: 'left' })),
    ...[39, 40].map((x, i) => ({ x, y: 0, targetMap: 'north', targetX: 35 + i, targetY: 46, facingDirection: 'up' })),
    ...[15, 16].map((x, i) => ({ x, y: 5, targetMap: 'market', targetX: 7 + i, targetY: 8, facingDirection: 'up' })),
    ...[33, 34].map((x, i) => ({ x, y: 5, targetMap: 'clinic', targetX: 6 + i, targetY: 8, facingDirection: 'up', requires: ['ch4Food'] })),
    ...[7, 8, 9].map((y, i) => ({
      x: AVENUE_WIDTH - 1, y, targetMap: 'forest', targetX: 1, targetY: 22 + i, facingDirection: 'right', requires: ['ch4Med'],
    })),
  ],
});

// O Salão do Sino (Parte 2): onde a fenda toca o chão. Nobilis espera no centro.
export const bellhall = createMap({
  floor: 'hall',
  wall: 'wallpaper-blue',
  rows: room(16, 13),
  objects: [
    { type: 'fissure', x: 4, y: 1, w: 8, h: 3, solid: false },
    { type: 'tower-bell', x: 7, y: 3, w: 2, h: 2, interact: 'bellBig' },
    ...[[2, 4], [13, 4], [2, 9], [13, 9]].map(([x, y]) => ({ type: 'crystal-cyan', x, y, interact: 'bellCrystal' })),
    ...[[3, 7], [12, 7]].map(([x, y]) => ({ type: 'gear', x, y, w: 2, h: 2, solid: false })),
  ],
  npcs: [{ id: 'nobilis', x: 7, y: 7, facing: 'down', interact: 'nobilisTrial' }],
  doors: [
    { x: 7, y: 12, targetMap: 'wilds', targetX: 2, targetY: 5, facingDirection: 'down' },
    { x: 8, y: 12, targetMap: 'wilds', targetX: 3, targetY: 5, facingDirection: 'down' },
  ],
});

// O Mercado: prateleiras (cada uma esconde comida), balcão e caixas.
export const market = createMap({
  floor: 'tile',
  wall: 'wallpaper-green',
  rows: room(16, 10),
  objects: [
    { type: 'shelf-food', x: 2, y: 2, w: 2, h: 2, interact: 'marketShelf1' },
    { type: 'shelf-food', x: 6, y: 2, w: 2, h: 2, interact: 'marketShelf2' },
    { type: 'shelf-food', x: 10, y: 2, w: 2, h: 2, interact: 'marketShelf3' },
    { type: 'fridge', x: 14, y: 2, interact: 'marketFridge' },
    { type: 'counter', x: 12, y: 6, w: 2, interact: 'marketCounter' },
    { type: 'crate', x: 2, y: 6, interact: 'marketCrate' },
    { type: 'crate', x: 3, y: 6, interact: 'marketCrate' },
    { type: 'crate', x: 2, y: 7, interact: 'marketCrate' },
    { type: 'plant', x: 1, y: 8 },
    { type: 'plant', x: 14, y: 8 },
  ],
  doors: [
    { x: 7, y: 9, targetMap: 'avenue', targetX: 15, targetY: 6, facingDirection: 'down' },
    { x: 8, y: 9, targetMap: 'avenue', targetX: 16, targetY: 6, facingDirection: 'down' },
  ],
});

// O Posto de Saúde: armários de remédio, a mesa da recepção e duas macas.
export const clinic = createMap({
  floor: 'tile',
  wall: 'wallpaper-blue',
  rows: room(14, 10),
  objects: [
    { type: 'med-cabinet', x: 2, y: 2, w: 1, h: 2, interact: 'clinicCabinet1' },
    { type: 'med-cabinet', x: 4, y: 2, w: 1, h: 2, interact: 'clinicCabinet2' },
    { type: 'desk', x: 7, y: 2, w: 2, interact: 'clinicDesk' },
    { type: 'fridge', x: 12, y: 2, interact: 'clinicFridge' },
    { type: 'bed', x: 2, y: 6, w: 2, h: 3, interact: 'clinicBed' },
    { type: 'bed', x: 10, y: 6, w: 2, h: 3, interact: 'clinicBedLia' },
    { type: 'plant', x: 5, y: 8 },
    { type: 'plant', x: 8, y: 8 },
  ],
  doors: [
    { x: 6, y: 9, targetMap: 'avenue', targetX: 33, targetY: 6, facingDirection: 'down' },
    { x: 7, y: 9, targetMap: 'avenue', targetX: 34, targetY: 6, facingDirection: 'down' },
  ],
});
