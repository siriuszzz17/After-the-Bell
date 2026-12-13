// O que o abrigo constrói: horta, poço, barracos, enfermaria, mesa, oficina e as ferramentas de quem trabalha.
import { block, dot, ellipse, fill, form, ground, hash, line, mat, poly, TEX, tube } from './artKit.js';

const WOOD = mat(0x8a5a36, TEX.grain);
const DARK = mat(0x57382a, TEX.grain);
const STONE = mat(0x8f8a98, TEX.stone);
const IRON = mat(0x565264, TEX.metal);
const SOIL = mat(0x5a3c2c, TEX.rough);
const LEAF = mat(0x4c8c44, TEX.leaf);
const LEAF2 = mat(0x76b04a, TEX.leaf);
const RED = mat(0xb8483c, TEX.rough);
const CLOTH = mat(0xcbbd98, TEX.cloth);
const SACK = mat(0xa88a5c, TEX.cloth);
const WATER = mat(0x4a86b0);

const plot = (stage) => [64, 40, (s) => {
  block(s, 1, 16, 62, 22, DARK, { bevel: 3 });
  block(s, 4, 19, 56, 16, SOIL, { bevel: 4 });
  for (const y of [23, 29]) line(s, [[5, y], [59, y]], 0x3a2418, 2);
  for (let i = 0; i < 8; i++) {
    const [x, y] = [9 + (i % 4) * 15, i < 4 ? 23 : 31];
    if (stage === 0) {
      dot(s, x, y - 1, 0xd8c890);
      dot(s, x + 1, y - 1, 0xb8a870);
      continue;
    }
    const r = 1.5 + stage * 1.6;
    form(s, ellipse(x - r * 0.6, y - r, r, r * 0.8), LEAF, { bevel: r, seed: i });
    form(s, ellipse(x + r * 0.6, y - r - stage, r, r * 0.8), LEAF2, { bevel: r, seed: i + 9 });
    if (stage === 3) form(s, ellipse(x + (i % 2 ? 2 : -2), y - r - 1, 2.6, 2.6), i < 4 ? RED : mat(0xe0a030), { bevel: 3 });
  }
}];

const well = [64, 80, (s) => {
  ground(s, 32, 74, 30, 6);
  form(s, ellipse(32, 62, 27, 14), STONE, { bevel: 9 });
  form(s, ellipse(32, 56, 22, 8), mat(0x1c2438), { bevel: 3 });
  for (let i = 0; i < 7; i++) line(s, [[9 + i * 8, 62 + (i % 2) * 4], [9 + i * 8, 70 + (i % 2) * 4]], 0x4a4658, 1);
  for (const x of [9, 55]) form(s, tube([[x, 58], [x, 16]], [3, 3]), DARK, { bevel: 3 });
  form(s, poly([[1, 22], [32, 3], [63, 22], [58, 26], [32, 12], [6, 26]]), RED, { bevel: 5 });
  form(s, tube([[9, 28], [55, 28]], [2, 2]), WOOD, { bevel: 2 });
  line(s, [[32, 28], [32, 44]], 0xd8c890, 1);
  block(s, 26, 43, 12, 11, WOOD, { bevel: 4 });
}];

const scarecrow = [32, 64, (s) => {
  ground(s, 16, 60, 11, 3);
  form(s, tube([[16, 60], [16, 18]], [2, 2]), DARK, { bevel: 2 });
  form(s, poly([[7, 26], [25, 26], [23, 46], [9, 46]]), mat(0x7a4a58, TEX.cloth), { bevel: 6 });
  form(s, tube([[2, 30], [30, 30]], [2.4, 2.4]), mat(0x7a4a58, TEX.cloth), { bevel: 3 });
  form(s, ellipse(16, 18, 8, 8), SACK, { bevel: 7 });
  form(s, poly([[4, 13], [28, 13], [21, 10], [18, 3], [13, 3], [11, 10]]), mat(0xc0a050, TEX.grain), { bevel: 3 });
  for (const x of [13, 19]) dot(s, x, 18, 0x20141c);
  for (const x of [2, 4, 28, 30]) line(s, [[x, 30], [x, 36]], 0xd8c070, 1);
}];

const barrel = [32, 40, (s) => {
  ground(s, 16, 36, 13, 4);
  form(s, poly([[6, 12], [26, 12], [29, 24], [26, 37], [6, 37], [3, 24]]), WOOD, { bevel: 8 });
  for (const y of [17, 31]) block(s, 4, y, 24, 3, IRON, { bevel: 2 });
  form(s, ellipse(16, 12, 10, 4), WATER, { bevel: 3 });
  dot(s, 12, 11, 0xd8f0ff);
}];

const sacks = [32, 36, (s) => {
  ground(s, 16, 31, 15, 4);
  for (const [x, y, rx, ry] of [[10, 24, 9, 10], [22, 25, 9, 9], [16, 14, 8, 9]]) {
    form(s, ellipse(x, y, rx, ry), SACK, { bevel: rx, seed: x });
    line(s, [[x - 3, y - ry + 2], [x + 3, y - ry + 2]], 0x5a4030, 2);
  }
}];

const longTable = [128, 72, (s) => {
  ground(s, 64, 64, 62, 7);
  block(s, 6, 52, 116, 8, DARK);
  for (const x of [12, 40, 82, 112]) block(s, x, 36, 6, 30, DARK, { bevel: 3 });
  block(s, 2, 16, 124, 24, WOOD, { bevel: 6 });
  for (const y of [24, 32]) line(s, [[4, y], [124, y]], 0x4a2e1e, 1);
  for (const [x, c] of [[18, 0xd8d2c4], [44, 0x6a9ab8], [88, 0xd8d2c4], [108, 0xc8a060]]) form(s, ellipse(x, 24, 7, 4), mat(c), { bevel: 3 });
  form(s, ellipse(66, 22, 13, 9), IRON, { bevel: 7 });
  form(s, ellipse(66, 17, 10, 4), mat(0xb06a30), { bevel: 3 });
}];

const shack = (roof, wall) => [128, 120, (s) => {
  ground(s, 66, 112, 62, 7);
  block(s, 10, 48, 108, 64, mat(wall, TEX.upright), { bevel: 5 });
  for (let x = 24; x < 116; x += 15) line(s, [[x, 50], [x, 110]], 0x3a2418, 1);
  form(s, poly([[2, 54], [20, 14], [108, 14], [126, 54]]), mat(roof, TEX.metal), { bevel: 8 });
  for (let x = 24; x < 112; x += 11) line(s, [[x, 16], [x + (x - 64) / 5, 52]], 0x2a2030, 1);
  block(s, 70, 20, 22, 16, mat(0x7a7488, TEX.metal), { bevel: 2 }); // remendo
  block(s, 26, 68, 24, 44, DARK, { bevel: 3 });
  dot(s, 45, 90, 0xe0aa3a);
  block(s, 66, 66, 36, 24, DARK, { bevel: 3 });
  fill(s, 70, 70, 28, 16, 0xf0b050);
  line(s, [[84, 70], [84, 85]], 0x5a3422, 2);
  line(s, [[70, 78], [97, 78]], 0x5a3422, 2);
  block(s, 64, 92, 40, 6, WOOD, { bevel: 2 });
  for (let x = 70; x < 102; x += 8) form(s, ellipse(x, 90, 4, 3), LEAF, { bevel: 3, seed: x });
}];

const medTent = [128, 104, (s) => {
  ground(s, 66, 96, 62, 7);
  form(s, poly([[64, 6], [122, 46], [118, 96], [10, 96], [6, 46]]), CLOTH, { bevel: 18 });
  form(s, poly([[64, 6], [122, 46], [6, 46]]), mat(0xb8a884, TEX.cloth), { bevel: 14 });
  form(s, poly([[46, 96], [50, 60], [78, 60], [82, 96]]), mat(0x2c2434), { bevel: 3 });
  for (const x of [48, 76]) form(s, poly([[x, 60], [x + 6, 60], [x + (x < 60 ? -4 : 10), 96], [x + (x < 60 ? -10 : 4), 96]]), CLOTH, { bevel: 4, seed: x });
  block(s, 58, 22, 12, 22, RED, { bevel: 2 });
  block(s, 53, 27, 22, 12, RED, { bevel: 2 });
}];

const workbench = [96, 56, (s) => {
  ground(s, 48, 50, 46, 5);
  for (const x of [8, 82]) block(s, x, 28, 6, 24, DARK, { bevel: 3 });
  block(s, 2, 18, 92, 14, WOOD, { bevel: 5 });
  form(s, poly([[10, 18], [34, 18], [30, 10], [22, 10], [20, 4], [12, 8]]), IRON, { bevel: 4 }); // bigorna
  form(s, tube([[46, 16], [64, 8]], [2, 2]), DARK, { bevel: 2 });
  block(s, 60, 3, 12, 8, IRON, { bevel: 3 });
  line(s, [[74, 17], [90, 12]], 0xb8b4c4, 2);
  block(s, 14, 38, 66, 5, DARK);
}];

const woodpile = [64, 40, (s) => {
  ground(s, 32, 35, 31, 4);
  for (const [x, y] of [[12, 30], [26, 30], [40, 30], [54, 30], [19, 19], [33, 19], [47, 19], [26, 9], [40, 9]]) {
    form(s, ellipse(x, y, 7.5, 6.5), DARK, { bevel: 4, seed: x + y });
    form(s, ellipse(x, y, 4.5, 4), mat(0xc89a66, TEX.grain), { bevel: 3, seed: x });
    dot(s, x, y, 0x6a4529);
  }
}];

const clothesline = [96, 64, (s) => {
  ground(s, 48, 59, 45, 3);
  for (const x of [6, 90]) form(s, tube([[x, 10], [x, 60]], [2.4, 2.8]), DARK, { bevel: 3 });
  line(s, [[6, 14], [48, 20], [90, 14]], 0xd8d2c4, 1);
  for (const [x, c, w, h] of [[14, 0x8a5a8a, 18, 24], [40, 0xd8d0c0, 14, 30], [62, 0x4a6a9a, 20, 20]]) {
    form(s, poly([[x, 17], [x + w, 18], [x + w - 2, 18 + h], [x + 2, 17 + h]]), mat(c, TEX.cloth), { bevel: 5, seed: x });
  }
}];

const watchtower = [96, 160, (s) => {
  ground(s, 50, 152, 46, 7);
  for (const [a, b] of [[14, 26], [82, 70]]) form(s, tube([[a, 154], [b, 56]], [4, 3.4]), DARK, { bevel: 4 });
  for (const y of [84, 118]) form(s, tube([[20, y], [76, y + 22]], [2, 2]), WOOD, { bevel: 2 });
  form(s, tube([[76, 84], [20, 106]], [2, 2]), WOOD, { bevel: 2 });
  block(s, 12, 48, 72, 14, WOOD, { bevel: 5 });
  for (let x = 16; x < 84; x += 13) block(s, x, 30, 5, 20, DARK, { bevel: 2 });
  block(s, 14, 28, 68, 5, WOOD);
  for (const x of [18, 74]) block(s, x, 16, 4, 16, DARK);
  form(s, poly([[6, 20], [48, 2], [90, 20]]), RED, { bevel: 6 });
  for (let y = 66; y < 150; y += 12) line(s, [[44, y], [54, y]], 0xc89a66, 2);
}];

const lantern = [32, 56, (s) => {
  ground(s, 16, 52, 9, 3);
  form(s, tube([[16, 52], [16, 20]], [2, 2]), DARK, { bevel: 2 });
  block(s, 9, 8, 14, 16, IRON, { bevel: 3 });
  fill(s, 12, 11, 8, 10, 0xffc860);
  fill(s, 14, 13, 4, 6, 0xfff0c0);
  form(s, poly([[7, 9], [16, 2], [25, 9]]), IRON, { bevel: 3 });
}];

// ferramentas que aparecem na mão de quem trabalha
const TOOLS = {
  'tool-water': [20, 16, (s) => {
    block(s, 3, 5, 10, 9, mat(0x6a9ab8, TEX.metal), { bevel: 3 });
    form(s, tube([[12, 8], [19, 4]], [1.6, 1.2]), mat(0x6a9ab8, TEX.metal), { bevel: 2 });
    line(s, [[4, 5], [7, 1], [11, 5]], 0x3a5a72, 1);
  }],
  'tool-plant': [16, 20, (s) => {
    form(s, tube([[3, 18], [11, 4]], [1.4, 1.4]), WOOD, { bevel: 2 });
    form(s, poly([[8, 1], [15, 4], [12, 9]]), IRON, { bevel: 2 });
  }],
  'tool-hammer': [16, 20, (s) => {
    form(s, tube([[5, 19], [8, 6]], [1.4, 1.4]), WOOD, { bevel: 2 });
    block(s, 3, 1, 11, 7, IRON, { bevel: 3 });
  }],
  'tool-sweep': [16, 28, (s) => {
    form(s, tube([[11, 1], [6, 19]], [1.3, 1.3]), WOOD, { bevel: 2 });
    form(s, poly([[2, 18], [10, 19], [11, 27], [0, 26]]), mat(0xc0a050, TEX.grain), { bevel: 3 });
  }],
  'tool-cook': [16, 16, (s) => {
    form(s, tube([[13, 1], [6, 11]], [1.2, 1.2]), WOOD, { bevel: 2 });
    form(s, ellipse(5, 12, 4, 3), IRON, { bevel: 3 });
  }],
  'tool-care': [16, 14, (s) => {
    block(s, 1, 3, 14, 10, CLOTH, { bevel: 3 });
    block(s, 7, 5, 3, 6, RED, { bevel: 1 });
    block(s, 5, 6, 7, 3, RED, { bevel: 1 });
    for (let x = 2; x < 14; x++) if (hash(x, 1) > 0.5) dot(s, x, 11, 0x9a8e70);
  }],
};

export const SHELTER_ART = {
  'plot-0': plot(0), 'plot-1': plot(1), 'plot-2': plot(2), 'plot-3': plot(3),
  well, scarecrow, 'water-barrel': barrel, sacks, 'long-table': longTable, shack: shack(0x8a4a3c, 0x8a6a4a),
  'med-tent': medTent, workbench, woodpile, clothesline, watchtower, lantern, ...TOOLS,
};
