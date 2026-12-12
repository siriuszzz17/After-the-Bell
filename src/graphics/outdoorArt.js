// O lado de fora: chão, casas, escola, árvores, a praça e a Avenida. Cada chave é [largura, altura, pintura].
import { block, door, dot, ellipse, fill, form, glass, ground, hash, INK, line, mat, mix, paintAll, poly, rect, shade, TEX, tube, vnoise } from './artKit.js';

const WOOD = mat(0x9a6238, TEX.grain);
const DARKWOOD = mat(0x6a3f28, TEX.grain);
const STONE = mat(0xaaa298, TEX.stone);
const DARKSTONE = mat(0x6e6878, TEX.stone);
const WHITE = mat(0xe4e2dc);
const IRON = mat(0x4a4756, TEX.metal);
const GOLD = mat(0xd4a040, TEX.metal);
const LEAF = mat(0x3f8246, TEX.leaf);
const LEAF_DARK = mat(0x27603c, TEX.leaf);
const LEAF_LIGHT = mat(0x6aa84c, TEX.leaf);

// ---------- chão ----------
function grass(s) {
  paintAll(s, (x, y) => {
    const n = vnoise(x / 8, y / 8, 3) * 0.6 + hash(x, y, 1) * 0.4;
    return [0x4a7f3c, 0x548b40, 0x5c9645, 0x639e49, 0x6ea850][Math.min(4, Math.floor(n * 5))];
  });
  for (let i = 0; i < 26; i++) {
    const [x, y] = [2 + Math.floor(hash(i, 2) * 28), 6 + Math.floor(hash(i, 7) * 24)];
    const h = 3 + (i % 3);
    for (let j = 0; j < h; j++) dot(s, x + (j === h - 1 ? (i % 2 ? 1 : -1) : 0), y - j, j > h - 3 ? 0x86bc5c : 0x3f7236);
  }
}

// Pedras encaixadas, cada uma com o seu tom, para o chão não virar xadrez.
function stones(s, list, base, gap) {
  fill(s, 0, 0, 32, 32, gap);
  list.forEach(([x, y, w, h], i) => {
    const tone = mix(base, hash(i, w) < 0.5 ? 0xd8cfc0 : 0x6a6478, hash(i, h) * 0.22);
    form(s, poly([[x + 2, y], [x + w - 2, y], [x + w, y + 2], [x + w, y + h - 2], [x + w - 2, y + h], [x + 2, y + h], [x, y + h - 2], [x, y + 2]]), mat(tone, TEX.stone), { bevel: 3, seed: i + 2, shadow: false, outline: false, lift: 0.04 });
  });
}
const PAVING = [[0, 0, 15, 15], [16, 0, 15, 15], [-8, 16, 15, 15], [8, 16, 15, 15], [24, 16, 15, 15]];
const COBBLE = [[0, 0, 13, 9], [14, 0, 17, 9], [-6, 10, 15, 10], [10, 10, 12, 10], [23, 10, 15, 10], [0, 21, 17, 10], [18, 21, 13, 10]];

function asphalt(s) {
  paintAll(s, (x, y) => {
    const n = hash(x, y, 5);
    if (n < 0.05) return 0x6a6774;
    if (n > 0.95) return 0x34323e;
    return mix(0x46434f, 0x4f4c58, vnoise(x / 9, y / 9, 8));
  });
}

const tile = (paint) => [32, 32, paint];
const GROUND = {
  'ground-g': tile(grass),
  'ground-s': tile((s) => stones(s, PAVING, 0xbcb4a8, 0x8a847c)),
  'ground-p': tile((s) => stones(s, COBBLE, 0xa89e92, 0x6e665e)),
  'ground-a': tile(asphalt),
  'ground-r': tile((s) => {
    asphalt(s);
    line(s, [[5, 6], [11, 9], [13, 15]], 0x2e2c36);
    line(s, [[22, 20], [26, 27], [31, 28]], 0x2e2c36);
  }),
  // faixa de pedestres: listras no sentido dos carros ('z' em rua deitada, 'y' em rua em pé)
  'ground-y': tile((s) => {
    asphalt(s);
    for (const x of [3, 19]) block(s, x, -3, 10, 38, mat(0xdedad0, TEX.rough), { bevel: 2, outline: false });
  }),
  'ground-z': tile((s) => {
    asphalt(s);
    for (const y of [3, 19]) block(s, -3, y, 38, 10, mat(0xdedad0, TEX.rough), { bevel: 2, outline: false });
  }),
};

// ---------- natureza ----------
function canopy(s, clumps) {
  for (const [x, y, r] of clumps) form(s, ellipse(x, y, r + 2, r), LEAF_DARK, { bevel: r, seed: x });
  for (const [x, y, r] of clumps) form(s, ellipse(x - 2, y - 3, r * 0.78, r * 0.7), LEAF, { bevel: r * 0.8, seed: y });
  for (const [x, y, r] of clumps) form(s, ellipse(x - 5, y - 7, r * 0.42, r * 0.36), LEAF_LIGHT, { bevel: r * 0.4, seed: x + y });
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = clumps[i % clumps.length];
    const [a, d] = [hash(i, 3) * Math.PI * 2, Math.sqrt(hash(i, 4)) * (r + 1)];
    const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d];
    const color = py < y ? LEAF_LIGHT.ramp[4] : LEAF_DARK.ramp[1];
    dot(s, px, py, color, true);
    dot(s, px + 1, py, color, true);
  }
}

const NATURE = {
  tree: [64, 92, (s) => {
    ground(s, 34, 85, 26, 6);
    form(s, tube([[32, 50], [31, 70], [32, 84]], [7, 9]), mat(0x76492e, TEX.upright), { bevel: 7 });
    for (const [a, b] of [[[28, 82], [18, 88]], [[36, 82], [47, 87]], [[32, 62], [20, 48]], [[32, 58], [45, 44]]]) form(s, tube([a, b], [4, 1.5]), mat(0x76492e, TEX.upright), { bevel: 3 });
    for (const y of [60, 68, 76]) line(s, [[28, y], [31, y + 5]], 0x3a2218, 1, true);
    canopy(s, [[18, 44, 14], [46, 44, 14], [32, 50, 13], [20, 28, 15], [44, 28, 15], [32, 18, 16], [32, 36, 16]]);
  }],
  bush: [32, 32, (s) => {
    ground(s, 17, 28, 15, 4);
    canopy(s, [[10, 20, 8], [22, 20, 8], [16, 13, 9]]);
    for (let i = 0; i < 4; i++) form(s, ellipse(8 + i * 6, 14 + (i % 2) * 8, 2, 2), mat(0xc8405a), { bevel: 2, shadow: false });
  }],
  flowers: [32, 32, (s) => {
    const colors = [0xf2f0ea, 0xe2646b, 0xf2c14e, 0xb884e0];
    for (let i = 0; i < 7; i++) {
      const [x, y] = [5 + hash(i, 1) * 22, 8 + hash(i, 9) * 18];
      line(s, [[x, y], [x, y + 6]], 0x2f6a36);
      line(s, [[x, y + 4], [x + 3, y + 2]], 0x5a9a48);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) form(s, ellipse(x + dx, y + dy, 1.9, 1.9), mat(colors[i % 4]), { bevel: 2, shadow: false, outline: false, lift: 0.2 });
      dot(s, x, y, 0x8a5a1f);
    }
  }],
};

// ---------- construções ----------
// Telhado em fileiras de telhas de barro, uma a uma.
function shingles(s, x, y, w, rows, spread, color) {
  for (let row = 0; row < rows; row++) {
    const inset = spread * (rows - 1 - row);
    const [left, right, top] = [x + inset, x + w - inset, y + row * 8];
    for (let tx = left - (row % 2) * 5; tx < right - 3; tx += 11) {
      const [a, b] = [Math.max(left, tx), Math.min(right, tx + 11)];
      form(s, poly([[a, top], [b, top], [b, top + 8], [(a + b) / 2, top + 11], [a, top + 8]]), mat(mix(color, hash(tx, row) < 0.5 ? 0x2a1c30 : 0xf0c8a0, hash(row, tx) * 0.2), TEX.rough), { bevel: 3, seed: tx + row });
    }
  }
}

function flowerBox(s, x, y, w) {
  for (let i = 0; i < w / 6; i++) {
    form(s, ellipse(x + 4 + i * 6, y - 1, 4, 3), LEAF, { bevel: 3, seed: i });
    form(s, ellipse(x + 4 + i * 6 + (i % 2), y - 3, 2, 2), mat([0xe2646b, 0xf2c14e, 0xf2f0ea][i % 3]), { bevel: 2, shadow: false, lift: 0.15 });
  }
  block(s, x, y, w, 7, DARKWOOD, { bevel: 3 });
}

function house(wall, roof) {
  return [192, 152, (s) => {
    ground(s, 98, 147, 96, 6);
    // chaminé de tijolo
    block(s, 140, 6, 20, 36, mat(0xa4503e, TEX.rough));
    for (let y = 12; y < 40; y += 6) line(s, [[140, y], [159, y]], 0x6a2c26, 1, true);
    block(s, 137, 3, 26, 7, DARKSTONE);
    block(s, 8, 70, 176, 76, mat(wall, TEX.grain), { bevel: 5 });
    for (let y = 80; y < 134; y += 9) {
      line(s, [[10, y], [182, y]], shade(wall, 0.68), 1, true);
      line(s, [[10, y + 1], [182, y + 1]], mix(wall, 0xffffff, 0.35), 1, true);
    }
    block(s, 8, 134, 176, 12, STONE);
    for (let x = 20; x < 180; x += 18) line(s, [[x, 135], [x, 144]], 0x6e665e, 1, true);
    for (const x of [8, 178]) block(s, x, 72, 7, 62, WHITE);
    shingles(s, 0, 16, 192, 7, 4.5, roof);
    block(s, 2, 72, 188, 8, mat(shade(roof, 0.6), TEX.grain));
    for (let i = 0; i < 4; i++) line(s, [[20 + i * 46, 82], [34 + i * 46, 82]], shade(wall, 0.55), 2, true);
    for (const x of [24, 140]) {
      for (const dx of [-11, 31]) {
        block(s, x + dx, 90, 9, 30, mat(shade(roof, 0.85), TEX.upright), { bevel: 3 });
        for (let y = 94; y < 118; y += 6) line(s, [[x + dx + 2, y], [x + dx + 6, y]], shade(roof, 0.45), 1, true);
      }
      glass(s, x, 92, 28, 28);
      flowerBox(s, x - 4, 123, 36);
    }
    door(s, 68, 98, 30, 47);
    block(s, 58, 86, 50, 7, mat(shade(roof, 0.8), TEX.rough));
    for (const x of [62, 100]) form(s, tube([[x, 93], [x + (x < 80 ? 6 : -6), 99]], [2, 1]), IRON, { bevel: 2, shadow: false });
    block(s, 62, 144, 42, 6, STONE);
    form(s, ellipse(110, 104, 3, 4), mat(0xf8d878), { bevel: 3, lift: 0.3 });
    // hera subindo num canto
    for (let i = 0; i < 26; i++) form(s, ellipse(172 + hash(i, 2) * 12, 82 + i * 2.4, 3.6, 3), i % 3 ? LEAF : LEAF_DARK, { bevel: 3, seed: i });
  }];
}

function bricks(s, x0, y0, w, h, color) {
  fill(s, x0, y0, w, h, shade(color, 0.55));
  for (let row = 0; row * 8 < h; row++) {
    for (let x = x0 - (row % 2) * 9; x < x0 + w; x += 18) {
      const [a, b] = [Math.max(x0, x), Math.min(x0 + w, x + 17)];
      if (b - a < 3) continue;
      block(s, a, y0 + row * 8, b - a, Math.min(7, y0 + h - (y0 + row * 8)), mat(mix(color, hash(x, row) < 0.5 ? 0x5a2030 : 0xe0a070, hash(row, x) * 0.3), TEX.rough), { bevel: 2, seed: x + row, outline: false });
    }
  }
}

const school = [320, 192, (s) => {
  ground(s, 164, 188, 156, 6);
  bricks(s, 4, 30, 312, 156, 0xb05a44);
  block(s, 0, 18, 320, 16, STONE);
  for (let x = 6; x < 314; x += 14) block(s, x, 34, 7, 5, STONE, { bevel: 2 });
  block(s, 0, 178, 320, 12, DARKSTONE);
  // frontão com relógio e nome
  block(s, 102, 0, 116, 72, STONE);
  form(s, ellipse(160, 20, 16, 16), GOLD, { bevel: 5 });
  form(s, ellipse(160, 20, 12, 12), WHITE, { bevel: 4 });
  for (let i = 0; i < 12; i++) dot(s, 160 + Math.cos(i * 0.524) * 9, 20 + Math.sin(i * 0.524) * 9, INK);
  line(s, [[160, 20], [160, 11]], INK, 2);
  line(s, [[160, 20], [167, 24]], INK, 2);
  block(s, 108, 40, 104, 24, mat(0x2c4676), { bevel: 4 });
  for (const x of [6, 304]) block(s, x, 34, 12, 148, STONE);
  for (const x of [26, 70, 228, 272]) {
    for (const y of [48, 112]) {
      block(s, x - 5, y - 12, 34, 9, STONE);
      glass(s, x, y, 24, 42, mat(0xd8ccb0), 0xa8d8f0, 0x2c4670, [2, 3]);
      block(s, x - 6, y + 45, 36, 7, STONE);
    }
  }
  // entrada em arco, porta dupla (tiles 5 e 6)
  block(s, 112, 84, 96, 102, STONE);
  form(s, ellipse(160, 122, 36, 26), DARKSTONE, { bevel: 8 });
  glass(s, 132, 108, 56, 12, mat(0xd8ccb0), 0xf8e0a0, 0xb07828, [4, 1]);
  for (const x of [128, 161]) door(s, x, 126, 31, 58);
  block(s, 116, 98, 88, 8, DARKWOOD);
  for (const x of [116, 196]) block(s, x, 106, 10, 78, STONE);
  for (const x of [121, 201]) form(s, ellipse(x, 128, 4, 6), mat(0xf8d878), { bevel: 4, lift: 0.3 });
  block(s, 120, 184, 80, 8, STONE);
}];

// ---------- praça ----------
const clockTower = [128, 192, (s) => {
  ground(s, 66, 187, 60, 6);
  bricks(s, 22, 52, 84, 134, 0x9a948e);
  for (const x of [18, 98]) block(s, x, 48, 12, 138, STONE, { bevel: 6 });
  block(s, 14, 44, 100, 12, STONE);
  block(s, 16, 118, 96, 9, STONE);
  block(s, 12, 176, 104, 12, DARKSTONE);
  // telhado de ardósia em pirâmide
  for (let row = 0; row < 6; row++) {
    const half = 12 + row * 7;
    form(s, poly([[64 - half + 6, 8 + row * 6], [64 + half - 6, 8 + row * 6], [64 + half, 16 + row * 6], [64 - half, 16 + row * 6]]), mat(row % 2 ? 0x515a7e : 0x626c92, TEX.rough), { bevel: 3, seed: row });
  }
  form(s, tube([[64, 0], [64, 12]], [2, 2]), GOLD, { bevel: 2 });
  form(s, ellipse(64, 3, 4, 4), GOLD, { bevel: 3 });
  // o mostrador, parado às sete e meia
  form(s, ellipse(64, 84, 30, 30), STONE, { bevel: 8 });
  form(s, ellipse(64, 84, 26, 26), GOLD, { bevel: 4 });
  form(s, ellipse(64, 84, 22, 22), mat(0xf4ecd4), { bevel: 5, lift: 0.1 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(s, [[64 + Math.cos(a) * 16, 84 + Math.sin(a) * 16], [64 + Math.cos(a) * 20, 84 + Math.sin(a) * 20]], INK, i % 3 ? 1 : 2);
  }
  line(s, [[64, 84], [64, 101]], INK, 2);
  line(s, [[64, 84], [55, 89]], INK, 3);
  form(s, ellipse(64, 84, 3, 3), GOLD, { bevel: 3 });
  for (const x of [32, 86]) glass(s, x, 130, 10, 22, STONE, 0x6a86b0, 0x161c34, [1, 2]);
  form(s, ellipse(64, 150, 20, 14), STONE, { bevel: 6 });
  door(s, 50, 150, 28, 34);
  for (let i = 0; i < 22; i++) form(s, ellipse(24 + hash(i, 4) * 10, 110 + i * 3.4, 3.6, 3), i % 3 ? LEAF : LEAF_DARK, { bevel: 3, seed: i });
}];

function awning(s, x, y, w, color) {
  for (let i = 0; i < w / 14; i++) {
    const [a, b] = [x + i * 14, Math.min(x + w, x + i * 14 + 14)];
    form(s, poly([[a, y], [b, y], [b, y + 18], [(a + b) / 2, y + 25], [a, y + 18]]), mat(i % 2 ? color : 0xf2ead6, TEX.cloth), { bevel: 5, seed: i });
  }
  block(s, x - 2, y - 4, w + 4, 7, DARKWOOD);
}

function loaf(s, x, y, r = 6) {
  form(s, ellipse(x, y, r, r * 0.62), mat(0xc8883a, TEX.rough), { bevel: 4 });
  line(s, [[x - r * 0.4, y - 2], [x - r * 0.1, y - 4]], 0xf0c070);
  line(s, [[x + r * 0.1, y - 1], [x + r * 0.4, y - 3]], 0xf0c070);
}

const bakery = [192, 128, (s) => {
  ground(s, 98, 123, 94, 5);
  shingles(s, 6, 6, 180, 5, 4, 0xa84a42);
  block(s, 8, 50, 176, 72, mat(0xe8d4a6, TEX.rough));
  block(s, 8, 112, 176, 10, STONE);
  awning(s, 12, 54, 168, 0xbc4440);
  glass(s, 20, 82, 56, 30, mat(0x8a5a38, TEX.grain), 0xf8e8b0, 0x8a5828, [1, 1]);
  block(s, 20, 101, 56, 4, DARKWOOD);
  for (let i = 0; i < 4; i++) loaf(s, 28 + i * 13, 98);
  for (let i = 0; i < 3; i++) loaf(s, 34 + i * 14, 110, 7);
  door(s, 92, 80, 32, 40);
  glass(s, 140, 82, 32, 26, mat(0x8a5a38, TEX.grain), 0xf8e8b0, 0x8a5828);
  block(s, 88, 70, 40, 7, DARKWOOD);
  loaf(s, 108, 73, 8);
  for (const [x, y] of [[138, 114], [158, 116]]) block(s, x, y, 18, 10, WOOD);
}];

const fountain = [128, 96, (s) => {
  ground(s, 66, 86, 64, 10);
  form(s, ellipse(64, 60, 62, 30), STONE, { bevel: 8 });
  form(s, ellipse(64, 56, 54, 22), DARKSTONE, { bevel: 4 });
  form(s, ellipse(64, 58, 50, 19), mat(0x3f7ca0), { bevel: 3, shadow: false, lift: 0.05 });
  for (let i = 0; i < 26; i++) {
    const [x, y] = [20 + hash(i, 2) * 88, 46 + hash(i, 5) * 24];
    line(s, [[x, y], [x + 4 + (i % 4), y]], i % 3 ? 0x8fcbe4 : 0xd8f4ff);
  }
  form(s, poly([[56, 26], [72, 26], [76, 62], [52, 62]]), STONE, { bevel: 7 });
  form(s, ellipse(64, 28, 22, 9), STONE, { bevel: 5 });
  form(s, ellipse(64, 26, 17, 5), mat(0x58a0c4), { bevel: 3 });
  form(s, poly([[60, 10], [68, 10], [69, 26], [59, 26]]), STONE, { bevel: 4 });
  form(s, ellipse(64, 9, 6, 6), GOLD, { bevel: 5 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) dot(s, 64 + side * (4 + i * 1.5), 14 + i * i * 0.16, i % 2 ? 0xd8f4ff : 0x8fcbe4);
    for (let i = 0; i < 14; i++) dot(s, 64 + side * (20 + i), 30 + i * i * 0.13, i % 2 ? 0xd8f4ff : 0x8fcbe4);
  }
  for (let i = 0; i < 9; i++) line(s, [[12 + i * 13, 82 - Math.abs(i - 4) * -1.6 - 2], [12 + i * 13, 88 - Math.abs(i - 4) * 2.4]], 0x6e665e, 1, true);
}];

const marketStall = [96, 72, (s) => {
  ground(s, 50, 67, 48, 5);
  for (const x of [8, 84]) form(s, tube([[x, 12], [x, 66]], [3, 3]), DARKWOOD, { bevel: 3 });
  block(s, 8, 42, 80, 24, WOOD);
  for (let x = 24; x < 84; x += 16) line(s, [[x, 44], [x, 64]], 0x4a2c1c, 2, true);
  block(s, 6, 38, 84, 8, DARKWOOD);
  const fruit = [0xd8444c, 0xf2b43e, 0x7ab84a, 0xe87a2a, 0x8a4a9a];
  for (let i = 0; i < 22; i++) form(s, ellipse(14 + (i % 11) * 6.8 + (i > 10 ? 3 : 0), i > 10 ? 30 : 36, 4, 4), mat(fruit[(i + (i > 10 ? 2 : 0)) % 5]), { bevel: 4 });
  awning(s, 2, 6, 92, 0x2f8a80);
}];

const bench = [64, 44, (s) => {
  ground(s, 34, 39, 31, 4);
  for (const x of [8, 56]) form(s, tube([[x, 12], [x, 26], [x - 2, 40]], [3, 2.5]), IRON, { bevel: 3 });
  for (const y of [4, 13]) block(s, 3, y, 58, 8, WOOD);
  for (const y of [23, 30]) block(s, 1, y, 62, 7, WOOD);
  for (const [x, y] of [[8, 8], [56, 8], [8, 26], [56, 26]]) form(s, ellipse(x, y, 2, 2), IRON, { bevel: 2 });
}];

const lamppost = [32, 112, (s) => {
  ground(s, 17, 108, 13, 3);
  form(s, tube([[16, 26], [16, 102]], [3, 3.6]), IRON, { bevel: 4 });
  for (const [y, r] of [[104, 9], [96, 6], [50, 5], [28, 6]]) form(s, ellipse(16, y, r, 3.6), IRON, { bevel: 3 });
  form(s, poly([[8, 10], [24, 10], [21, 26], [11, 26]]), mat(0xf8d478), { bevel: 6, lift: 0.3 });
  form(s, ellipse(16, 17, 3, 5), mat(0xfff6d0), { bevel: 3, lift: 0.4, shadow: false });
  for (const x of [9, 16, 23]) line(s, [[x, 10], [x + (x < 16 ? 2 : x > 16 ? -2 : 0), 26]], 0x2a2836);
  form(s, poly([[5, 11], [16, 2], [27, 11]]), IRON, { bevel: 4 });
  form(s, ellipse(16, 2, 2.5, 2.5), GOLD, { bevel: 2 });
}];

const sign = [64, 52, (s) => {
  ground(s, 34, 47, 27, 4);
  for (const x of [13, 50]) form(s, tube([[x, 24], [x, 48]], [3, 3]), DARKWOOD, { bevel: 3 });
  block(s, 2, 5, 60, 30, WOOD, { bevel: 5 });
  block(s, 6, 9, 52, 22, mat(0x2c4676), { bevel: 3 });
  for (const [y, w] of [[13, 42], [19, 32], [25, 38]]) line(s, [[11, y], [11 + w, y]], 0xe9ecef, 2);
  for (const x of [5, 58]) form(s, ellipse(x, 8, 2, 2), GOLD, { bevel: 2 });
}];

const mailbox = [32, 48, (s) => {
  ground(s, 18, 43, 13, 3);
  form(s, tube([[16, 26], [16, 44]], [3, 3.5]), DARKWOOD, { bevel: 3 });
  form(s, poly([[4, 14], [8, 8], [24, 8], [28, 14], [28, 28], [4, 28]]), mat(0xbc4440, TEX.metal), { bevel: 7 });
  line(s, [[8, 18], [24, 18]], INK, 2);
  block(s, 24, 2, 4, 14, GOLD);
  block(s, 10, 22, 8, 4, WHITE);
}];

const fence = [64, 36, (s) => {
  ground(s, 32, 32, 32, 4);
  for (const y of [13, 24]) block(s, 0, y, 64, 5, mat(0xbcbab4, TEX.grain));
  for (let x = 3; x < 64; x += 16) {
    form(s, poly([[x, 9], [x + 5, 3], [x + 10, 9], [x + 10, 32], [x, 32]]), mat(0xe4e2da, TEX.upright), { bevel: 4 });
    for (const y of [15, 26]) dot(s, x + 5, y, INK);
  }
}];

function car(color) {
  return [64, 104, (s) => {
    ground(s, 36, 98, 27, 6);
    for (const y of [20, 74]) for (const x of [5, 52]) block(s, x, y, 8, 18, mat(0x1c1a22), { bevel: 3 });
    form(s, poly([[14, 4], [50, 4], [57, 14], [57, 90], [50, 99], [14, 99], [7, 90], [7, 14]]), mat(color, TEX.metal), { bevel: 10 });
    form(s, poly([[14, 30], [50, 30], [52, 74], [12, 74]]), mat(mix(color, 0xffffff, 0.15), TEX.metal), { bevel: 8 });
    glass(s, 17, 33, 30, 13, mat(shade(color, 0.7)), 0xbfe4f4, 0x2c4a70, [1, 1]);
    glass(s, 17, 62, 30, 9, mat(shade(color, 0.7)), 0x7aa8c8, 0x1c3050, [1, 1]);
    for (const x of [13, 43]) {
      block(s, x, 7, 9, 6, mat(0xf8e090), { lift: 0.3 });
      block(s, x, 91, 9, 5, mat(0xc8383e));
    }
    for (const x of [5, 53]) block(s, x, 34, 7, 8, mat(shade(color, 0.8)));
    line(s, [[20, 14], [18, 27]], mix(color, 0xffffff, 0.5), 2, true);
    line(s, [[44, 14], [46, 27]], shade(color, 0.6), 2, true);
  }];
}

const cat = [32, 32, (s) => {
  ground(s, 17, 28, 13, 3);
  const fur = mat(0x86848e, TEX.leaf);
  form(s, tube([[23, 24], [29, 22], [28, 14]], [3, 2]), fur, { bevel: 3 });
  form(s, ellipse(16, 21, 9, 8), fur, { bevel: 7 });
  form(s, ellipse(16, 21, 4, 6), mat(0xc4c2ca, TEX.leaf), { bevel: 4, shadow: false });
  for (const x of [10, 22]) form(s, poly([[x - 4, 9], [x + (x < 16 ? -2 : 2), 1], [x + 4, 9]]), fur, { bevel: 3 });
  form(s, ellipse(16, 11, 9, 8), fur, { bevel: 7 });
  for (const x of [12, 20]) {
    form(s, ellipse(x, 10, 2.4, 2), mat(0xf2e060), { bevel: 2, shadow: false, lift: 0.3 });
    line(s, [[x, 9], [x, 11]], INK);
  }
  dot(s, 16, 14, 0xc97a80);
  for (const side of [-1, 1]) line(s, [[16 + side * 3, 14], [16 + side * 9, 13]], 0xd8d6de);
}];

// ---------- o que a cidade virou ----------
const barricade = [64, 32, (s) => {
  ground(s, 32, 28, 31, 4);
  for (const x of [6, 58]) form(s, tube([[x, 4], [x, 30]], [2.6, 3]), DARKWOOD, { bevel: 3 });
  for (const [y, tilt, c] of [[8, -2, 0x7c4c33], [17, 2, 0x6a4529], [24, -1, 0x8a5a3a]]) form(s, poly([[1, y - tilt], [63, y + tilt], [63, y + tilt + 6], [1, y - tilt + 6]]), mat(c, TEX.grain), { bevel: 3, seed: y });
  form(s, poly([[18, 2], [42, 4], [40, 28], [20, 26]]), mat(0x8a8f9a, TEX.metal), { bevel: 4 });
  for (const [x, y] of [[21, 5], [38, 7], [23, 23], [37, 24]]) form(s, ellipse(x, y, 2, 2), IRON, { bevel: 2 });
  for (const dx of [0, 5, 10]) line(s, [[24 + dx, 10], [29 + dx, 20]], 0x6a1a2a, 2, true);
}];

const rubble = [32, 32, (s) => {
  ground(s, 16, 28, 15, 4);
  for (const [x, y, r, c] of [[9, 23, 7, 0x7a7488], [21, 20, 9, 0x8f8a9c], [24, 27, 5, 0x6a6478], [13, 14, 6, 0x9a95a8], [7, 28, 4, 0x8a847c]]) {
    form(s, poly([[x - r, y + r * 0.5], [x - r * 0.6, y - r * 0.8], [x + r * 0.3, y - r], [x + r, y - r * 0.1], [x + r * 0.6, y + r * 0.7]]), mat(c, TEX.stone), { bevel: 4, seed: x });
  }
  form(s, tube([[20, 16], [26, 4]], [1.4, 1]), mat(0x8a4a2a, TEX.metal), { bevel: 2 });
  form(s, tube([[14, 12], [8, 5], [12, 2]], [1.2, 0.8]), mat(0x8a4a2a, TEX.metal), { bevel: 2 });
}];

function flame(s, x, y, size) {
  for (const [k, color] of [[1, 0xc8503a], [0.7, 0xf29440], [0.4, 0xfadc70]]) {
    form(s, poly([[x - size * k * 0.6, y], [x - size * k * 0.3, y - size * k * 0.7], [x - size * k * 0.1, y - size * k * 0.45], [x + size * k * 0.15, y - size * k * 1.4], [x + size * k * 0.45, y - size * k * 0.6], [x + size * k * 0.6, y]]), mat(color), { bevel: 3, shadow: false, outline: false, lift: 0.3 });
  }
}

const fireBarrel = [32, 32, (s) => {
  ground(s, 17, 29, 12, 3);
  form(s, poly([[7, 13], [25, 13], [24, 29], [8, 29]]), mat(0x5a5468, TEX.metal), { bevel: 6 });
  for (const y of [17, 25]) block(s, 6, y, 20, 3, IRON, { bevel: 2 });
  form(s, ellipse(16, 13, 9, 3), mat(0x2a2230), { bevel: 2 });
  flame(s, 16, 14, 12);
  dot(s, 11, 20, 0xf29440);
  dot(s, 21, 22, 0xfadc70);
}];

// ---------- Avenida: mercado, posto e acampamento ----------
function shopFront(s, wall, roofColor) {
  ground(s, 130, 122, 126, 6);
  shingles(s, 6, 2, 244, 3, 4, roofColor);
  block(s, 8, 28, 240, 94, mat(wall, TEX.rough));
  block(s, 8, 112, 240, 10, STONE);
}

const marketBuilding = [256, 128, (s) => {
  shopFront(s, 0xe4d6b8, 0x3f7a52);
  block(s, 8, 28, 240, 24, mat(0x2f6b4a, TEX.grain));
  awning(s, 14, 56, 228, 0x3b8f5a);
  const goods = [0xc8444c, 0xf2b43e, 0x5aa05a, 0x4f7cb8, 0xe88a3a];
  for (const x0 of [22, 168]) {
    glass(s, x0, 84, 66, 28, mat(0x8a5a38, TEX.grain), 0xbfe0f0, 0x24384e, [3, 1]);
    for (let i = 0; i < 7; i++) {
      block(s, x0 + 3 + i * 9, 101 - (i % 3) * 3, 7, 11 + (i % 3) * 3, mat(goods[i % 5]), { bevel: 3 });
      form(s, ellipse(x0 + 6 + i * 9, 94, 3, 3), mat(goods[(i + 2) % 5]), { bevel: 3 });
    }
  }
  for (const x of [104, 130]) {
    door(s, x, 80, 22, 40);
    glass(s, x + 4, 86, 14, 16, DARKWOOD, 0xbfe0f0, 0x24384e, [1, 1]);
  }
  for (const x of [4, 236]) {
    block(s, x, 106, 16, 16, WOOD);
    line(s, [[x, 106], [x + 16, 122]], 0x4a2c1c, 2, true);
  }
}];

const clinicBuilding = [256, 128, (s) => {
  shopFront(s, 0xe8e6e0, 0x5a86aa);
  block(s, 8, 46, 240, 8, mat(0x3f6d94));
  block(s, 104, 56, 48, 46, mat(0xf4f4f0), { bevel: 6 });
  form(s, poly([[120, 62], [136, 62], [136, 71], [145, 71], [145, 87], [136, 87], [136, 96], [120, 96], [120, 87], [111, 87], [111, 71], [120, 71]]), mat(0xc8383e), { bevel: 5 });
  for (const x0 of [22, 62, 168, 208]) glass(s, x0, 66, 28, 32, mat(0xc8c8cc), 0xbfe0f0, 0x2c4670);
  block(s, 100, 108, 56, 14, mat(0xb8bcc6, TEX.metal));
  for (const x of [112, 144]) form(s, tube([[x, 104], [x, 120]], [2, 2]), IRON, { bevel: 2 });
  for (const x of [12, 244]) {
    block(s, x - 6, 108, 12, 14, mat(0xa4503e, TEX.rough));
    canopy(s, [[x, 100, 9]]);
  }
}];

const tent = [96, 64, (s) => {
  ground(s, 50, 58, 48, 6);
  form(s, poly([[48, 3], [92, 58], [4, 58]]), mat(0x6f8250, TEX.cloth), { bevel: 16 });
  form(s, poly([[48, 3], [92, 58], [66, 58]]), mat(0x58693e, TEX.cloth), { bevel: 10 });
  form(s, poly([[48, 20], [66, 58], [30, 58]]), mat(0x2a2230), { bevel: 3 });
  form(s, poly([[48, 20], [42, 58], [30, 58]]), mat(0x7d9260, TEX.cloth), { bevel: 5 });
  form(s, tube([[48, 0], [48, 12]], [2, 2]), DARKWOOD, { bevel: 2 });
  for (const [x, y, c] of [[18, 40, 0xc9a14a], [70, 34, 0xc65f5f]]) {
    block(s, x, y, 13, 11, mat(c, TEX.cloth), { bevel: 3 });
    for (let i = 0; i < 13; i += 3) dot(s, x + i, y + 1, INK);
  }
  for (const [a, b] of [[[20, 38], [1, 62]], [[76, 38], [95, 62]]]) line(s, [a, b], 0xc4b48e);
}];

const campfire = [32, 32, (s) => {
  ground(s, 16, 27, 15, 5);
  for (let i = 0; i < 8; i++) form(s, ellipse(16 + Math.cos(i * 0.785) * 13, 25 + Math.sin(i * 0.785) * 5, 3.6, 3), STONE, { bevel: 3, seed: i });
  form(s, tube([[6, 27], [26, 21]], [3.4, 3.4]), DARKWOOD, { bevel: 3 });
  form(s, tube([[6, 21], [26, 27]], [3.4, 3.4]), WOOD, { bevel: 3 });
  flame(s, 16, 23, 15);
}];

const bellArch = [128, 128, (s) => {
  ground(s, 66, 122, 62, 6);
  const rock = mat(0x524a66, TEX.stone);
  for (const x of [4, 98]) {
    for (let y = 40; y < 120; y += 16) block(s, x + (y % 32 ? 2 : 0), y, 26, 15, rock, { bevel: 5, seed: y });
    block(s, x - 2, 114, 32, 12, DARKSTONE);
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    form(s, ellipse(64 + Math.cos(a) * 46, 46 + Math.sin(a) * 36, 13, 12), rock, { bevel: 6, seed: i });
  }
  form(s, poly([[30, 120], [30, 52], [44, 30], [64, 22], [84, 30], [98, 52], [98, 120]]), mat(0x1a0e2e), { bevel: 14, shadow: false });
  form(s, tube([[64, 8], [64, 30]], [2, 2]), GOLD, { bevel: 2 });
  form(s, poly([[56, 30], [72, 30], [76, 48], [84, 58], [44, 58], [52, 48]]), GOLD, { bevel: 9 });
  line(s, [[66, 32], [61, 42], [68, 48], [63, 58]], 0xb47aff, 2);
  for (let i = 0; i < 14; i++) {
    const [x, y] = [36 + hash(i, 2) * 56, 66 + hash(i, 6) * 48];
    line(s, [[x, y], [x, y - 3 - (i % 3)]], 0x7a4ac0);
  }
  for (const x of [17, 111]) for (const y of [56, 88]) line(s, [[x, y], [x, y + 8], [x + 3, y + 4]], 0xb47aff, 2, true);
}];

export const OUTDOOR_ART = {
  ...GROUND,
  ...NATURE,
  'house-home': house(0xf0d8a4, 0xb4524a),
  'house-blue': house(0x9fbcd8, 0x5a5f82),
  'house-green': house(0xb4cea0, 0x9a6a43),
  school,
  path: [32, 32, (s) => {
    for (const [x, y, rx, ry] of [[10, 6, 8, 6], [23, 10, 7, 6], [9, 22, 7, 7], [23, 24, 8, 6]]) form(s, ellipse(x, y, rx, ry), STONE, { bevel: 4, seed: x + y });
  }],
  'clock-tower': clockTower,
  bakery,
  fountain,
  'market-stall': marketStall,
  bench,
  lamppost,
  'school-sign': sign,
  mailbox,
  fence,
  'car-red': car(0xbc4440),
  'car-white': car(0xd4d8e0),
  cat,
  barricade,
  rubble,
  'fire-barrel': fireBarrel,
  market: marketBuilding,
  clinic: clinicBuilding,
  tent,
  campfire,
  'bell-arch': bellArch,
};
