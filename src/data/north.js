// O Bairro Norte: um bairro inteiro de casas abandonadas, saído da Avenida (abre em `ch4Open`).
// Ruas em grade, quarteirões com casas, quintais, carros largados, patrulhas. A casa do Seu Tomás guarda
// o mapa dos túneis, que o segundo sino pede (logic/saga.js, bellGate). Dados puros.
import { createMap } from '../logic/map.js';

export const NORTH_W = 72;
export const NORTH_H = 48;
// A rua que desce para a Avenida: a porta fica na borda de baixo.
export const NORTH_GATE = [35, 36];

const HROADS = [[6, 8], [22, 24], [38, 40]];
const VROADS = [[4, 6], [34, 36], [64, 66]];
const inside = ([a, b], v) => v >= a && v <= b;
const road = (x, y) => HROADS.some((r) => inside(r, y)) || VROADS.some((r) => inside(r, x));

function rows() {
  return Array.from({ length: NORTH_H }, (_, y) => Array.from({ length: NORTH_W }, (_, x) => {
    if (road(x, y)) return 'r';
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (road(x + dx, y + dy)) return 's';
    return 'g';
  }).join(''));
}

const hash = (n) => Math.abs(Math.sin(n * 91.345) * 47453.5453) % 1;
const HOUSES = ['house-green', 'house-blue', 'house-home'];
// quarteirões: [x0, y0] do canto de grama
const BLOCKS = [[8, 10], [38, 10], [8, 26], [38, 26]];
const narra = (text) => ({ text });

function objects() {
  const list = [];
  let n = 0;
  BLOCKS.forEach(([bx, by], b) => {
    for (const [dx, dy] of [[1, 0], [10, 0], [18, 0], [1, 6], [10, 6], [18, 6]]) {
      const [x, y] = [bx + dx, by + dy];
      const k = b * 7 + dx + dy;
      // a casa do Seu Tomás: a de esquina do primeiro quarteirão
      if (b === 0 && dx === 1 && dy === 0) {
        list.push({ type: 'house-home', id: 'tomas-house', x, y, w: 6, h: 4, interact: 'tomasHouse' });
        continue;
      }
      // um terreno em cada quarteirão virou entulho e mato
      if (hash(k) < 0.18) {
        list.push({ type: 'rubble', x: x + 1, y: y + 1 }, { type: 'tree', x: x + 3, y, w: 2 }, { type: 'bush', x: x + 2, y: y + 3 });
        continue;
      }
      const looted = hash(k + 3) < 0.45;
      list.push({
        type: HOUSES[Math.floor(hash(k + 1) * 3)], x, y, w: 6, h: 4,
        ...(looted ? { id: `loot-north-${n++}`, interact: 'loot', kind: ['food', 'medicine', 'scrap'][Math.floor(hash(k + 2) * 3)] } : { interact: 'northHouse' }),
      });
    }
    // árvores e cercas no fundo do quarteirão
    list.push({ type: 'tree', x: bx + 8, y: by + 10, w: 2 }, { type: 'tree', x: bx + 16, y: by + 10, w: 2 });
  });
  // a faixa de cima e a de baixo: praça pequena, um parquinho morto, mato
  list.push(
    ...[10, 16, 22, 28, 42, 48, 54, 60].map((x, i) => ({ type: i % 3 ? 'tree' : 'bush', x, y: 1, ...(i % 3 ? { w: 2 } : {}) })),
    ...[10, 18, 26, 42, 50, 58].map((x) => ({ type: 'fence', x, y: 44, w: 2 })),
    { type: 'bench', x: 20, y: 44, w: 2, interact: 'bench' }, { type: 'bench', x: 46, y: 44, w: 2, interact: 'bench' },
  );
  // a rua não é segura: carros largados, barricadas, entulho e fogo
  list.push(
    { type: 'car-red', x: 34, y: 12, w: 2, h: 3 }, { type: 'car-white', x: 65, y: 28, w: 2, h: 3 }, { type: 'car-red', x: 4, y: 32, w: 2, h: 3 },
    ...[[4, 0], [64, 0], [4, 45], [64, 45], [34, 0]].map(([x, y]) => ({ type: 'barricade', x, y, w: 2 })),
    ...[[20, 7], [50, 23], [12, 39], [58, 7], [27, 23]].map(([x, y]) => ({ type: 'rubble', x, y })),
    ...[[9, 5], [37, 21], [62, 37], [32, 41], [68, 9]].map(([x, y]) => ({ type: 'fire-barrel', x, y })),
    ...[[3, 9], [33, 25], [67, 25], [33, 41]].map(([x, y]) => ({ type: 'lamppost', x, y })),
  );
  // quem dorme nos quintais e os Ecos Perdidos
  list.push(
    { type: 'fallen-adult-a', id: 'rescue-north-0', x: 46, y: 15, w: 2, interact: 'rescue', goneIf: 'rescue-north-0' },
    { type: 'fallen-adult-b', id: 'rescue-north-1', x: 14, y: 31, w: 2, interact: 'rescue', goneIf: 'rescue-north-1' },
    ...[[60, 2], [2, 20], [69, 34]].map(([x, y], i) => ({ type: 'lost-echo', id: `echo-north-${i}`, x, y, interact: 'lostEcho', goneIf: `echo-north-${i}` })),
  );
  // patrulhas nas ruas
  const kinds = ['sombra-fraca', 'sombra-densa', 'sombra-espreitadora', 'sombra-carapaca'];
  [[20, 7], [50, 7], [5, 15], [35, 17], [65, 15], [14, 23], [44, 23], [5, 31], [35, 33], [65, 33], [22, 39], [52, 39]].forEach(([x, y], i) => {
    if (list.some((o) => o.x === x && o.y === y)) x += 1;
    list.push({ type: 'distorted', id: `north-${i}`, enemy: kinds[i % 4], monster: `north-${i}`, x, y, patrol: true, needs: 'ch4Open' });
  });
  return list;
}

export const north = createMap({
  outdoor: true,
  rows: rows(),
  labels: [{ text: 'BAIRRO NORTE', x: 35.5, y: 43 }],
  objects: objects(),
  doors: NORTH_GATE.map((x, i) => ({ x, y: NORTH_H - 1, targetMap: 'avenue', targetX: 39 + i, targetY: 1, facingDirection: 'down' })),
});

export const NORTH_INTERACTIONS = {
  northHouse: () => ({ lines: [narra('A porta está arrombada. Já levaram tudo: até as lâmpadas.')] }),
  tomasHouse: (story) => {
    if (story.seen.includes('tomas-map')) return { lines: [narra('A casa do Seu Tomás. O mapa já está com você.')] };
    if (!story.bells?.length) return { lines: [narra('Uma casa de esquina com relógios na janela, todos parados. A porta está amarrada com arame.'), narra('Não é sua. Ainda não há motivo para entrar.')] };
    return {
      lines: [
        narra('Você desfaz o arame. Lá dentro, relógios em todas as paredes, todos parados na mesma hora.'),
        narra('Na mesa, um mapa da cidade de antes, desenhado à mão. Os túneis, a represa e o bairro de baixo estão marcados a lápis.'),
        narra('Ao lado de cada marca, uma letra miúda: "sino".'),
        { speaker: 'Você', text: '{serio}Ele sabia. {preocupado}Esse tempo todo, o Seu Tomás sabia onde ficavam.' },
      ],
      set: { seen: [...story.seen, 'tomas-map'] },
    };
  },
};
