import { STORY_MAPS } from './story/maps.js';
import { REGION_MAPS } from './saga.js';
import { DUNGEON_MAPS, linkPassages } from './dungeons.js';
import { createMap } from '../logic/map.js';
import { clocktower, emyhouse, GATE, schoolroof, square, zackhouse } from './chapterMaps.js';
import { avenue, bellhall, clinic, market } from './cityMaps.js';
import { forest } from './forest.js';
import { wilds } from './wilds.js';
import { north } from './north.js';

// Onde o protagonista fica ao levantar da cama.
export const START = { mapId: 'bedroom', x: 3, y: 3, facing: 'down' };

// '#' é parede. As duas primeiras linhas formam a parede do fundo.
// Objetos: posição e tamanho em tiles; solid: false não bloqueia o caminho.
export const MAPS = {
  ...REGION_MAPS,
  ...DUNGEON_MAPS,
  bedroom: createMap({
    floor: 'wood',
    wall: 'wallpaper-blue',
    rows: [
      '############',
      '############',
      '#..........#',
      '#..........#',
      '#..........#',
      '#..........#',
      '#..........#',
      '#..........#',
      '#..........#',
      '############',
    ],
    objects: [
      { type: 'window', x: 1, y: 1, w: 2, solid: false },
      { type: 'poster', x: 8, y: 1, solid: false },
      { type: 'rug-blue', x: 4, y: 5, w: 4, h: 2, solid: false },
      { type: 'bed', x: 1, y: 2, w: 2, h: 3, interact: 'bed' },
      { type: 'wardrobe', x: 4, y: 2, w: 2, interact: 'wardrobe' },
      { type: 'mirror', x: 7, y: 2, interact: 'mirror' },
      { type: 'desk', x: 9, y: 2, w: 2, interact: 'desk' },
      { type: 'plant', x: 10, y: 8 },
      { type: 'shelf', x: 1, y: 8, w: 2 },
    ],
    doors: [
      { x: 6, y: 9, targetMap: 'kitchen', targetX: 2, targetY: 2, facingDirection: 'down', requires: ['isDressed'] },
    ],
  }),

  kitchen: createMap({
    floor: 'tile',
    wall: 'wallpaper-yellow',
    rows: [
      '##############',
      '##############',
      '#............#',
      '#............#',
      '#............#',
      '#............#',
      '#............#',
      '#............#',
      '#............#',
      '#............#',
      '##############',
    ],
    objects: [
      { type: 'window', x: 6, y: 1, w: 2, solid: false },
      { type: 'doormat', x: 7, y: 9, solid: false },
      { type: 'counter', x: 4, y: 2, w: 2 },
      { type: 'sink', x: 6, y: 2, w: 2 },
      { type: 'counter', x: 8, y: 2 },
      { type: 'stove', x: 9, y: 2, interact: 'stove' },
      { type: 'fridge', x: 12, y: 2, interact: 'fridge' },
      { type: 'chair-left', x: 4, y: 6 },
      { type: 'table', x: 5, y: 6, w: 3, h: 2, interact: 'table' },
      { type: 'chair-right', x: 8, y: 6 },
      { type: 'plant', x: 1, y: 9 },
      { type: 'plant', x: 12, y: 9 },
    ],
    npcs: [{ id: 'mom', x: 10, y: 4, facing: 'down', interact: 'mom' }],
    doors: [
      { x: 2, y: 1, targetMap: 'bedroom', targetX: 6, targetY: 8, facingDirection: 'up' },
      { x: 10, y: 1, targetMap: 'livingroom', targetX: 6, targetY: 8, facingDirection: 'up' },
      {
        x: 7, y: 10, targetMap: 'street', targetX: 4, targetY: 6, facingDirection: 'down',
        requires: ['isDressed', 'talkedToMom', 'hasAteBreakfast'],
      },
    ],
  }),
  livingroom: createMap({
    floor: 'wood',
    wall: 'wallpaper-blue',
    rows: ['#'.repeat(14), '#'.repeat(14), ...Array(7).fill('#' + '.'.repeat(12) + '#'), '#'.repeat(14)],
    objects: [
      { type: 'window', x: 5, y: 1, w: 2, solid: false, interact: 'livingWindow' },
      { type: 'family-photo', x: 7, y: 1, solid: false, interact: 'familyPhoto' },
      { type: 'sofa', x: 2, y: 2, w: 3, interact: 'sofa' },
      { type: 'tv', x: 8, y: 2, w: 2, interact: 'tv' },
      { type: 'shelf', x: 11, y: 2, w: 2, interact: 'bookshelf' },
      { type: 'rug-blue', x: 4, y: 4, w: 4, h: 2, solid: false },
      { type: 'floor-lamp', x: 12, y: 5, interact: 'lamp' },
      { type: 'plant', x: 1, y: 7 },
      { type: 'plant', x: 12, y: 7 },
    ],
    doors: [{ x: 6, y: 9, targetMap: 'kitchen', targetX: 10, targetY: 2, facingDirection: 'down' }],
  }),

  street: createMap({
    outdoor: true,
    // g grama, s calçada, a asfalto (bloqueia), z faixa de pedestres, r estrada que se anda, p pedra, d trilha de terra
    rows: [
      ...Array(7).fill('g'.repeat(17) + 'a'.repeat(4) + 'g'.repeat(19)),
      // d: a trilha de terra que sai da calçada, a oeste, e segue pelos Campos da Fenda
      ...Array(3).fill('d'.repeat(3) + 's'.repeat(14) + 'z'.repeat(4) + 's'.repeat(19)),
      // r: a estrada que desce até a Praça do Relógio. Dá para andar nela, e as sebes dos dois lados
      // não deixam ninguém contornar a rua por ali: a única passagem para o outro lado segue a faixa.
      ...Array(5).fill('g'.repeat(16) + 's' + 'r'.repeat(4) + 's' + 'g'.repeat(18)),
    ],
    objects: [
      // caminhos de pedra até as portas
      ...[4, 12, 25].map((x) => ({ type: 'path', x, y: 6, solid: false })),
      { type: 'path', x: 34, y: 6, solid: false },
      { type: 'path', x: 35, y: 6, solid: false },

      { type: 'house-home', x: 2, y: 2, w: 6, h: 4 },
      { type: 'house-blue', x: 10, y: 2, w: 6, h: 4 },
      { type: 'house-green', x: 23, y: 2, w: 6, h: 4 },
      { type: 'school', x: 30, y: 1, w: 10, h: 5 },

      { type: 'tree', x: 0, y: 3, w: 2 },
      { type: 'tree', x: 8, y: 3, w: 2 },
      { type: 'tree', x: 21, y: 2, w: 2 },
      { type: 'tree', x: 1, y: 11, w: 2 },
      { type: 'tree', x: 9, y: 12, w: 2 },
      { type: 'tree', x: 13, y: 11, w: 2 },
      { type: 'tree', x: 22, y: 12, w: 2 },
      { type: 'tree', x: 28, y: 11, w: 2 },
      { type: 'tree', x: 37, y: 11, w: 2 },

      ...[6, 15, 22, 31].map((x) => ({ type: 'lamppost', x, y: 10 })),
      ...[1, 7, 9, 15, 29].map((x) => ({ type: 'bush', x, y: 6 })),
      ...[3, 6, 11, 24, 26, 33, 35].map((x, i) => ({ type: 'flowers', x, y: 11 + (i % 2), solid: false })),
      ...Array.from({ length: 8 }, (_, i) => ({ type: 'fence', x: i * 2, y: 14, w: 2 })),
      ...Array.from({ length: 9 }, (_, i) => ({ type: 'fence', x: 22 + i * 2, y: 14, w: 2 })),

      // Patrulha: depois que a farm abre, a rua da cidade também é deles.
      ...[['st1', 'sombra-fraca', 10, 8], ['st2', 'sombra-densa', 27, 9], ['st3', 'sombra-fraca', 18, 12]].map(([id, enemy, x, y]) => ({
        type: 'distorted', id, enemy, monster: id, x, y, patrol: true, needs: 'farmOpen',
      })),
      ...[[11, 10], [24, 12], [33, 10]].map(([x, y]) => ({ type: 'rubble', x, y })),
      ...[[9, 10], [29, 10]].map(([x, y]) => ({ type: 'fire-barrel', x, y })),
      { type: 'car-red', x: 17, y: 1, w: 2, h: 3 },
      { type: 'car-white', x: 19, y: 4, w: 2, h: 3 },
      ...[10, 11, 12, 13, 14].flatMap((y) => [16, 21].map((x) => ({ type: 'bush', x, y }))),
      ...[15, 22].map((x) => ({ type: 'lamppost', x, y: 12 })),
      { type: 'mailbox', x: 6, y: 6, interact: 'mailbox' },
      { type: 'bench', x: 25, y: 10, w: 2, interact: 'bench' },
      { type: 'school-sign', x: 37, y: 6, w: 2, interact: 'schoolSign' },
      { type: 'school-sign', x: 3, y: 10, w: 2, interact: 'wildSign' },
    ],
    doors: [
      { x: 4, y: 5, targetMap: 'kitchen', targetX: 7, targetY: 9, facingDirection: 'up' },
      { x: 34, y: 5, targetMap: 'hall', targetX: 3, targetY: 7, facingDirection: 'up' },
      { x: 35, y: 5, targetMap: 'hall', targetX: 4, targetY: 7, facingDirection: 'up' },
      // Capítulo 2: as casas dos amigos e a praça. Só abrem depois do reencontro.
      { x: 12, y: 5, targetMap: 'zackhouse', targetX: 6, targetY: 8, facingDirection: 'up', requires: ['reunited'] },
      { x: 25, y: 5, targetMap: 'emyhouse', targetX: 5, targetY: 7, facingDirection: 'up', requires: ['reunited'] },
      ...Array.from({ length: GATE.w }, (_, i) => ({
        x: GATE.streetX + i, y: 14, targetMap: 'square', targetX: GATE.x + i, targetY: 1, facingDirection: 'down', requires: ['plazaOpen'],
      })),
      // A saída oeste leva aos Campos da Fenda, aberta só a partir do segundo dia.
      ...[0, 1, 2].map((i) => ({
        x: 0, y: 7 + i, targetMap: 'wilds', targetX: 62, targetY: 30 + i, facingDirection: 'left', requires: ['dayTwo'],
      })),
    ],
  }),

  // A casa do velho, perto da fenda.
  elderhouse: createMap({
    floor: 'wood',
    wall: 'wallpaper-green',
    rows: ['#'.repeat(9), '#'.repeat(9), ...Array(5).fill('#' + '.'.repeat(7) + '#'), '#'.repeat(9)],
    objects: [
      { type: 'window', x: 3, y: 1, w: 2, solid: false },
      { type: 'shelf', x: 1, y: 2, w: 2, interact: 'elderShelf' },
      { type: 'bed', x: 6, y: 2, w: 2, h: 3, interact: 'elderBed' },
      { type: 'rug-blue', x: 2, y: 4, w: 4, h: 2, solid: false },
      { type: 'desk', x: 3, y: 2, w: 2, interact: 'elderDesk' },
      { type: 'plant', x: 1, y: 6 },
    ],
    npcs: [{ id: 'elder', x: 4, y: 4, facing: 'down', interact: 'elder' }],
    doors: [{ x: 4, y: 7, targetMap: 'wilds', targetX: 8, targetY: 8, facingDirection: 'down' }],
  }),

  wilds,
  zackhouse,
  emyhouse,
  square,
  clocktower,
  schoolroof,
  avenue,
  bellhall,
  market,
  clinic,
  forest,
  north,

  hall: createMap({
    floor: 'hall',
    wall: 'wallpaper-green',
    rows: ['#'.repeat(20), '#'.repeat(20), ...Array(6).fill('#' + '.'.repeat(18) + '#'), '#'.repeat(20)],
    objects: [
      ...[1, 2, 3, 4, 5, 6, 7].map((x) => ({ type: x % 2 ? 'locker' : 'locker-red', x, y: 2, interact: 'lockers' })),
      { type: 'notice-board', x: 9, y: 1, w: 2, solid: false, interact: 'noticeBoard' },
      { type: 'window', x: 12, y: 1, w: 2, solid: false },
      { type: 'trophy-case', x: 17, y: 2, w: 2, interact: 'trophies' },
      { type: 'plant', x: 1, y: 7 },
      { type: 'hall-bench', x: 9, y: 7, w: 3 },
      { type: 'plant', x: 18, y: 7 },
    ],
    doors: [
      { x: 3, y: 8, targetMap: 'street', targetX: 34, targetY: 6, facingDirection: 'down' },
      { x: 4, y: 8, targetMap: 'street', targetX: 35, targetY: 6, facingDirection: 'down' },
      { x: 15, y: 1, targetMap: 'classroom', targetX: 2, targetY: 9, facingDirection: 'up' },
    ],
  }),

  classroom: createMap({
    floor: 'wood',
    wall: 'wallpaper-green',
    rows: ['#'.repeat(14), '#'.repeat(14), ...Array(8).fill('#' + '.'.repeat(12) + '#'), '#'.repeat(14)],
    objects: [
      { type: 'blackboard', x: 4, y: 1, w: 6, solid: false },
      { type: 'clock', x: 11, y: 1, solid: false },
      ...[2, 4, 7].map((y) => ({ type: 'side-window', x: 13, y, h: 2, solid: false })),
      ...[4, 7].map((y) => ({ type: 'sunbeam', x: 11, y, w: 2, h: 2, solid: false })),
      { type: 'teacher-desk', x: 8, y: 3, w: 2 },

      // Carteiras: cada uma ocupa o tampo e a cadeira (2 tiles de altura).
      ...[4, 7].flatMap((y) =>
        [3, 6, 9, 12].map((x) => {
          const mine = x === 12 && y === 4;
          const taken = ['3,4', '9,4', '6,7', '12,7'].includes(`${x},${y}`);
          const interact = mine ? 'windowDesk' : taken ? 'classmate' : 'otherDesk';
          return { type: 'school-desk', x, y, h: 2, mine, interact };
        }),
      ),
      { type: 'mate-a', x: 3, y: 5, solid: false },
      { type: 'mate-b', x: 9, y: 5, solid: false },
      { type: 'mate-c', x: 6, y: 8, solid: false },
      { type: 'mate-a', x: 12, y: 8, solid: false },
    ],
    npcs: [{ id: 'teacher', x: 6, y: 3, facing: 'down', interact: 'teacher' }],
    doors: [{ x: 2, y: 10, targetMap: 'hall', targetX: 15, targetY: 2, facingDirection: 'down' }],
  }),
};

// As passagens das masmorras e das zonas da fenda: cada uma sabe aonde leva.
Object.assign(MAPS, STORY_MAPS);
linkPassages(MAPS);
