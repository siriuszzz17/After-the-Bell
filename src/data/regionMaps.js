// As quatro regiões dos sinos: cada uma com a própria planta. Dados puros.
// Tiles: '.' chão, ',' outro chão, '=' trilho, '#' parede, '~' água funda.
import { createMap } from '../logic/map.js';

function plan(width, height, fill, rooms) {
  const grid = Array.from({ length: height }, () => Array(width).fill(fill));
  for (const [x0, y0, x1, y1, tile = '.'] of rooms) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) grid[y][x] = tile;
  }
  return grid.map((row) => row.join(''));
}

const at = (type, spots, size = {}) => spots.map(([x, y]) => ({ type, x, y, ...size }));
const beds = (y, xs) => at('hospital-bed', xs.map((x) => [x, y]), { h: 2 });

const PLANS = {
  // Corredor central, três enfermarias de cada lado e a capela no alto.
  hospital: {
    entry: { x: 14, y: 17 },
    rows: plan(28, 20, '#', [
      [9, 1, 18, 4, ','], [13, 5, 14, 5], [12, 6, 15, 18],
      [1, 6, 10, 9], [11, 7, 11, 8], [1, 11, 10, 13], [11, 12, 11, 12], [1, 15, 10, 18], [11, 16, 11, 17],
      [17, 6, 26, 9], [16, 7, 16, 8], [17, 11, 26, 13], [16, 12, 16, 12], [17, 15, 26, 18], [16, 16, 16, 17],
    ]),
    exit: [12, 18], bell: [13, 1], memories: [[2, 9], [24, 12], [2, 18]],
    enemies: [[13, 10], [6, 8], [22, 17]],
    scenery: [
      ...beds(6, [2, 4, 6, 8, 18, 20, 22, 24]), ...beds(11, [2, 4, 6, 8]), ...beds(15, [4, 6, 8, 18, 20, 22, 24]),
      ...at('med-cabinet', [[10, 6], [17, 11], [26, 15]]), ...at('rubble', [[12, 13], [20, 13], [9, 3]]),
      ...at('fire-barrel', [[9, 1], [18, 1], [15, 15]]),
    ],
  },
  // Plataforma, a via com o trem parado, a galeria de manutenção e a plataforma de lá.
  metro: {
    entry: { x: 4, y: 14 },
    rows: plan(44, 18, '#', [
      [1, 11, 14, 16, ','], [6, 10, 8, 10],
      [1, 6, 42, 9], [1, 7, 42, 8, '='],
      [18, 1, 30, 4], [19, 5, 20, 5], [28, 5, 29, 5],
      [32, 11, 42, 16, ','], [36, 10, 38, 10],
    ]),
    exit: [1, 15], bell: [39, 11], memories: [[24, 1], [13, 12], [42, 6]],
    enemies: [[16, 9], [26, 3], [34, 8]],
    scenery: [
      ...at('train-car', [[10, 7], [21, 7]], { w: 6, h: 2 }), ...at('barricade', [[29, 9]], { w: 2 }),
      ...at('rubble', [[5, 6], [18, 9], [31, 6], [21, 3], [40, 9]]),
      ...at('crate', [[9, 11], [10, 11], [18, 1], [30, 4], [32, 16]]),
      ...at('fire-barrel', [[1, 11], [14, 11], [32, 11], [42, 16], [30, 1]]),
    ],
  },
  // Passarelas em zigue-zague sobre a água, subindo até a crista.
  dam: {
    entry: { x: 4, y: 21 },
    rows: plan(30, 24, '~', [
      [1, 18, 9, 22], [10, 20, 20, 21], [21, 16, 28, 22], [23, 10, 24, 15],
      [18, 5, 27, 9], [11, 7, 17, 8], [4, 6, 10, 13], [6, 4, 7, 5], [3, 1, 18, 3, ','],
    ]),
    exit: [1, 22], bell: [11, 1], memories: [[27, 21], [26, 5], [5, 13]],
    enemies: [[25, 18], [21, 7], [8, 9]],
    scenery: [
      ...at('gear', [[3, 1], [16, 1]], { w: 2, h: 2 }), ...at('crate', [[9, 18], [21, 16], [28, 16], [18, 9], [4, 6]]),
      ...at('barricade', [[18, 5]], { w: 2 }), ...at('rubble', [[2, 19], [27, 17], [20, 8], [9, 12], [8, 3]]),
      ...at('fire-barrel', [[1, 18], [28, 22], [27, 9], [10, 6], [14, 3]]),
    ],
  },
  // Ruas alagadas entre as casas, a porta azul e a igreja no alto.
  drowned: {
    entry: { x: 3, y: 23 },
    rows: plan(36, 26, '~', [
      [1, 21, 34, 24], [8, 10, 11, 20], [26, 10, 29, 20], [1, 7, 34, 9], [14, 1, 23, 6, ','],
      [1, 20, 34, 20, ','], [1, 10, 7, 10, ','], [30, 10, 34, 10, ','],
    ]),
    exit: [1, 24], bell: [18, 1], memories: [[2, 7], [33, 7], [33, 23]],
    enemies: [[9, 14], [27, 14], [19, 8]],
    scenery: [
      ...at('house-blue', [[2, 16]], { w: 6, h: 4 }), ...at('house-home', [[13, 16], [1, 11]], { w: 6, h: 4 }),
      ...at('house-green', [[19, 12], [29, 16]], { w: 6, h: 4 }),
      ...at('car-red', [[15, 21]], { w: 2, h: 3 }), ...at('car-white', [[27, 17]], { w: 2, h: 3 }),
      ...at('barricade', [[23, 24]], { w: 2 }), ...at('rubble', [[10, 11], [6, 9], [30, 7], [22, 22], [16, 4]]),
      ...at('fire-barrel', [[14, 1], [23, 1], [12, 21], [34, 20], [1, 9]]),
    ],
  },
};

export function regionMap(id) {
  const { rows, entry, exit, bell, memories, enemies, scenery } = PLANS[id];
  const kinds = ['sombra-densa', 'sombra-espreitadora', 'sombra-carapaca'];
  return createMap({
    theme: id,
    entry,
    rows,
    objects: [
      { type: 'school-sign', x: exit[0], y: exit[1], w: 2, interact: `exit-${id}` },
      // a primeira memória fica na entrada; as outras duas estão nas alas de baixo (data/dungeons.js)
      { type: 'memory-knot', x: memories[0][0], y: memories[0][1], interact: `memory-${id}-0` },
      ...memories.slice(1).map(([x, y], i) => ({ type: 'crate', x, y, id: `loot-${id}-${i}`, interact: 'loot', kind: i ? 'medicine' : 'food' })),
      // onde ficava o sino: a descida para a Ala 2
      {
        type: 'passage', id: `pass-${id}-next`, x: bell[0], y: bell[1], interact: 'passage',
        toMap: `${id}-2`, toPass: `pass-${id}-2-back`, say: 'Uma passagem desce para o fundo. O sino toca lá embaixo, abafado.',
      },
      ...scenery,
      ...enemies.map(([x, y], i) => ({
        type: 'distorted', id: `${id}-${i}`, enemy: kinds[i], monster: `${id}-${i}`, x, y, patrol: true, needs: 'nobilisBack',
      })),
    ],
  });
}
