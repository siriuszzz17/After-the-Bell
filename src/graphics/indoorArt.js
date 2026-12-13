// Por dentro: pisos, paredes, móveis da casa, da escola e da torre. Cada chave é [largura, altura, pintura].
import { block, door, dot, ellipse, fill, form, glass, ground, hash, INK, line, mat, mix, paintAll, poly, shade, TEX, tube, vnoise } from './artKit.js';

const WOOD = mat(0xa86f45, TEX.grain);
const DARKWOOD = mat(0x74452c, TEX.grain);
const PLANK = mat(0x8c5a36, TEX.upright);
const WHITE = mat(0xe8e8ea);
const LINEN = mat(0xece8de, TEX.cloth);
const IRON = mat(0x55515f, TEX.metal);
const STEEL = mat(0x9aa4b2, TEX.metal);
const GOLD = mat(0xe0aa3a, TEX.metal);
const BRASS = mat(0xc49a46, TEX.metal);
const SKIN = mat(0xf0c09a);
const LEAF = mat(0x3f8246, TEX.leaf);
const BOOKS = [0xc8505a, 0x4f7cb8, 0x3f8a5a, 0xf2c14e, 0x8a5fa8, 0xd87a3a];

const shadow = (s, pad = 4) => ground(s, s.w / 2 + 2, s.h - 5, s.w / 2 - pad + 3, 5);
const knob = (s, x, y) => form(s, ellipse(x, y, 2.4, 2.4), GOLD, { bevel: 2, shadow: false });

// ---------- pisos e paredes ----------
const boards = (s) => {
  for (let row = 0; row < 8; row++) {
    const color = [0xb47a4c, 0xa86e44, 0xbc8456, 0xae7448][(row * 3) % 4];
    fill(s, 0, row * 8, 64, 8, color);
    const cut = (row * 23 + 9) % 64;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 64; x++) {
        const grain = vnoise(x / 11 + row * 7, y / 1.4, row);
        let c = mix(color, grain > 0.5 ? 0xd49a68 : 0x7c4a30, Math.abs(grain - 0.5) * 0.7);
        if (y === 7 || x === cut) c = 0x5e3824;
        else if (y === 0 || x === (cut + 1) % 64) c = mix(c, 0xf0c090, 0.35);
        dot(s, x, row * 8 + y, c);
      }
    }
    for (const x of [cut + 4, cut - 5]) dot(s, (x + 64) % 64, row * 8 + 3, 0x4a2c1c);
  }
};

const checker = (light, dark, size) => (s) => {
  paintAll(s, (x, y) => {
    const [tx, ty] = [Math.floor(x / size), Math.floor(y / size)];
    const [u, v] = [x % size, y % size];
    let c = (tx + ty) % 2 ? dark : light;
    c = mix(c, 0x8a8478, vnoise(x / 5, y / 5, 4) * 0.22);
    if (u === size - 1 || v === size - 1) return shade(c, 0.72);
    if (u === 0 || v === 0) return mix(c, 0xffffff, 0.4);
    if (hash(x, y, 9) < 0.015) return shade(c, 0.85);
    return c;
  });
};

const wall = (base, motif, accent) => [32, 64, (s) => {
  paintAll(s, (x, y) => mix(base, shade(base, 0.86), vnoise(x / 9, y / 9, 2)));
  if (motif === 'stripes') for (let x = 0; x < 32; x += 16) fill(s, x, 0, 6, 48, mix(base, 0x2a1c40, 0.14));
  for (let y = 10; y < 46; y += 14) {
    for (const [x, dy] of [[11, 0], [27, 7]]) {
      for (const [ox, oy] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) dot(s, x + ox, y + dy + oy, accent);
      dot(s, x, y + dy, mix(accent, 0xffffff, 0.5));
    }
  }
  fill(s, 0, 0, 32, 5, INK);
  block(s, -2, 4, 36, 4, DARKWOOD, { bevel: 2, outline: false });
  fill(s, 0, 8, 32, 3, shade(base, 0.6));
  // lambri de madeira
  block(s, -2, 46, 36, 5, WOOD, { bevel: 2 });
  for (let x = 0; x < 32; x += 16) {
    block(s, x, 51, 16, 11, DARKWOOD, { bevel: 2, outline: false });
    block(s, x + 3, 53, 10, 7, WOOD, { bevel: 3 });
  }
  fill(s, 0, 62, 32, 2, INK);
}];

// ---------- quarto ----------
function bedFrame(s, cover, patchwork = false) {
  shadow(s, 2);
  block(s, 1, 0, 62, 30, DARKWOOD, { bevel: 7 });
  block(s, 6, 5, 52, 16, WOOD, { bevel: 4 });
  block(s, 3, 16, 58, 80, LINEN, { bevel: 10 });
  form(s, ellipse(32, 30, 20, 10), WHITE, { bevel: 9 });
  block(s, 3, 46, 58, 48, mat(cover, TEX.cloth), { bevel: 14 });
  block(s, 4, 44, 56, 9, mat(mix(cover, 0xffffff, 0.6), TEX.cloth), { bevel: 4 });
  if (patchwork) {
    const patches = [0xe2646b, 0xf2c14e, 0x5fa0a0, 0xd9c6ef];
    for (let y = 58; y < 88; y += 11) for (let x = 8; x < 52; x += 13) block(s, x, y, 11, 9, mat(patches[(x + y) % 4], TEX.cloth), { bevel: 3 });
  } else {
    for (let y = 62; y < 88; y += 12) for (let x = 12; x < 56; x += 14) form(s, poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]]), mat(mix(cover, 0xffffff, 0.35)), { bevel: 3, shadow: false });
  }
  block(s, 1, 90, 62, 13, DARKWOOD, { bevel: 5 });
  for (const x of [1, 57]) block(s, x, 86, 6, 17, WOOD, { bevel: 3 });
}

const bed = [64, 104, (s) => bedFrame(s, 0x4f7cb8)];

const bedNina = [64, 104, (s) => {
  bedFrame(s, 0x9a6a8f, true);
  form(s, ellipse(32, 31, 10, 10), mat(0xe8c4a0), { bevel: 9 });
  form(s, ellipse(32, 24, 12, 7), mat(0xcfcad6, TEX.leaf), { bevel: 6 });
  for (const x of [22, 42]) form(s, tube([[x, 26], [x + (x < 32 ? -3 : 3), 40]], [3, 1.5]), mat(0xcfcad6, TEX.leaf), { bevel: 3 });
  for (const x of [28, 36]) line(s, [[x - 2, 32], [x + 1, 32]], INK);
  line(s, [[52, 62], [55, 72], [51, 82]], 0xe2444c, 2);
}];

// O herói dormindo: cabeça no travesseiro e o cobertor subindo.
const sleeper = [64, 104, (s) => {
  form(s, ellipse(32, 30, 11, 11), SKIN, { bevel: 10 });
  const hair = mat(0x241e2c, TEX.leaf);
  form(s, ellipse(32, 22, 13, 8), hair, { bevel: 7 });
  for (const [x, y] of [[22, 26], [43, 26], [27, 18], [38, 17]]) form(s, ellipse(x, y, 4, 5), hair, { bevel: 4 });
  for (const x of [27, 36]) line(s, [[x - 1, 32], [x + 3, 32]], INK);
  line(s, [[30, 37], [34, 37]], 0xc88a70);
  form(s, poly([[8, 40], [56, 40], [60, 88], [4, 88]]), mat(0x4f7cb8, TEX.cloth), { bevel: 14 });
  block(s, 7, 39, 50, 9, mat(0xc8d8f0, TEX.cloth), { bevel: 4 });
  for (const x of [20, 44]) form(s, ellipse(x, 62, 7, 12), mat(0x5a88c4, TEX.cloth), { bevel: 7, shadow: false, outline: false });
}];

const wardrobe = [64, 72, (s) => {
  shadow(s, 2);
  block(s, 2, 6, 60, 60, DARKWOOD, { bevel: 6 });
  block(s, 0, 1, 64, 8, WOOD);
  for (const x of [5, 33]) {
    block(s, x, 11, 26, 42, PLANK, { bevel: 4 });
    block(s, x + 4, 15, 18, 34, WOOD, { bevel: 6 });
  }
  block(s, 5, 55, 54, 10, PLANK);
  knob(s, 27, 34);
  knob(s, 37, 34);
  knob(s, 32, 60);
  for (const x of [3, 55]) block(s, x, 66, 6, 5, DARKWOOD);
}];

const mirror = [32, 72, (s) => {
  shadow(s, 3);
  for (const x of [7, 25]) form(s, tube([[x, 52], [x + (x < 16 ? -3 : 3), 70]], [2.4, 2]), DARKWOOD, { bevel: 3 });
  form(s, ellipse(16, 32, 14, 30), WOOD, { bevel: 7 });
  form(s, ellipse(16, 32, 10, 25), mat(0x9fd0df), { bevel: 10, shadow: false, lift: 0.1 });
  line(s, [[11, 22], [17, 12]], 0xeafcff, 3, true);
  line(s, [[13, 34], [23, 20]], 0xd8f4fa, 1, true);
  form(s, ellipse(16, 3, 3, 3), GOLD, { bevel: 3 });
}];

const desk = [64, 60, (s) => {
  shadow(s, 2);
  for (const x of [5, 55]) block(s, x, 30, 6, 28, DARKWOOD, { bevel: 3 });
  block(s, 38, 36, 18, 16, PLANK);
  knob(s, 47, 44);
  block(s, 0, 22, 64, 14, WOOD);
  block(s, 7, 16, 22, 11, WHITE, { bevel: 2 });
  for (const y of [19, 22]) line(s, [[10, y], [25, y]], 0x8a94a6);
  block(s, 33, 18, 7, 10, mat(0x3f8a5a));
  form(s, tube([[50, 28], [52, 18], [47, 10]], [1.6, 1.6]), IRON, { bevel: 2 });
  form(s, poly([[38, 12], [44, 4], [56, 8], [52, 16]]), mat(0xd0505a, TEX.metal), { bevel: 5 });
  form(s, ellipse(46, 14, 5, 2), mat(0xfff0b0), { bevel: 2, lift: 0.3 });
  line(s, [[14, 14], [26, 12]], 0xe8b040, 2);
}];

const shelf = [64, 56, (s) => {
  shadow(s, 2);
  block(s, 1, 2, 62, 50, DARKWOOD, { bevel: 5 });
  for (const y of [6, 28]) {
    fill(s, 5, y, 54, 20, 0x3a2218);
    for (let x = 7, i = y; x < 54; i++) {
      const w = 4 + (i % 3);
      const h = 13 + ((i * 7) % 6);
      const c = mat(BOOKS[(i * 5) % BOOKS.length]);
      if (i % 7 === 3) form(s, poly([[x, y + 20], [x + 6, y + 20 - h], [x + 11, y + 20 - h + 2], [x + 5, y + 20]]), c, { bevel: 3 });
      else block(s, x, y + 20 - h, w, h, c, { bevel: 2, seed: i });
      line(s, [[x + 1, y + 24 - h], [x + w - 2, y + 24 - h]], 0xf0d890, 1, true);
      x += i % 7 === 3 ? 12 : w + 1;
    }
    block(s, 3, y + 20, 58, 3, WOOD, { bevel: 2 });
  }
}];

const plant = [32, 56, (s) => {
  shadow(s, 3);
  const leaf = (x, y, rx, ry, a) => {
    form(s, ellipse(x, y, rx, ry, a), LEAF, { bevel: rx, seed: x + y });
    line(s, [[x - Math.cos(a - Math.PI / 2) * ry * 0.8, y - Math.sin(a - Math.PI / 2) * ry * 0.8], [x + Math.cos(a - Math.PI / 2) * ry * 0.8, y + Math.sin(a - Math.PI / 2) * ry * 0.8]], 0x1f4a2a, 1, true);
  };
  leaf(16, 14, 6, 14, 0);
  leaf(8, 22, 5, 12, -0.7);
  leaf(24, 20, 5, 13, 0.7);
  leaf(10, 33, 4, 10, -1.2);
  leaf(22, 32, 4, 10, 1.2);
  leaf(16, 27, 5, 12, 0.15);
  form(s, poly([[7, 38], [25, 38], [22, 53], [10, 53]]), mat(0xc2673f, TEX.rough), { bevel: 6 });
  block(s, 5, 35, 22, 6, mat(0xd47a4c, TEX.rough), { bevel: 3 });
}];

const windowArt = [64, 40, (s) => {
  glass(s, 7, 5, 50, 27, WHITE, 0xbfe6fa, 0x6aa8d8, [2, 1]);
  form(s, ellipse(20, 14, 8, 3), mat(0xffffff), { bevel: 3, shadow: false, outline: false });
  form(s, ellipse(44, 21, 9, 3), mat(0xffffff), { bevel: 3, shadow: false, outline: false });
  for (const [x, dir] of [[2, 1], [62, -1]]) {
    form(s, poly([[x, 1], [x + dir * 17, 1], [x + dir * 9, 16], [x + dir * 13, 34], [x, 34]]), mat(0xd9786b, TEX.cloth), { bevel: 5 });
    form(s, tube([[x, 19], [x + dir * 10, 17]], [2, 2]), GOLD, { bevel: 2 });
  }
  block(s, 0, 0, 64, 4, DARKWOOD, { bevel: 2 });
  block(s, 0, 34, 64, 6, WOOD, { bevel: 2 });
}];

const poster = [32, 40, (s) => {
  block(s, 3, 3, 26, 34, mat(0x2f3560), { bevel: 3 });
  form(s, ellipse(16, 16, 8, 8), mat(0xf2c14e), { bevel: 7 });
  form(s, ellipse(19, 13, 7, 7), mat(0x2f3560), { bevel: 3, shadow: false, outline: false });
  for (const [x, y] of [[8, 9], [24, 22], [9, 24], [23, 7]]) dot(s, x, y, 0xffffff);
  for (const [y, w] of [[28, 18], [32, 12]]) line(s, [[16 - w / 2, y], [16 + w / 2, y]], 0xe9ecef, 2);
  for (const x of [5, 27]) dot(s, x, 5, 0xc8383e);
}];

const rug = (w, h, base, edge, mark) => [w, h, (s) => {
  block(s, 2, 2, w - 4, h - 4, mat(edge, TEX.cloth), { bevel: 3 });
  block(s, 7, 7, w - 14, h - 14, mat(base, TEX.cloth), { bevel: 3, outline: false });
  for (let x = 12; x < w - 12; x += 6) for (const y of [9, h - 10]) dot(s, x, y, mark);
  if (w >= 64) {
    const [cx, cy] = [w / 2, h / 2];
    for (const [r, color] of [[18, mark], [13, base], [8, mark], [4, edge]]) form(s, poly([[cx - r * 1.8, cy], [cx, cy - r], [cx + r * 1.8, cy], [cx, cy + r]]), mat(color, TEX.cloth), { bevel: 2, shadow: false });
    for (const x of [24, w - 24]) form(s, ellipse(x, cy, 6, 6), mat(mark, TEX.cloth), { bevel: 3 });
  }
  for (let y = 4; y < h - 4; y += 4) for (const x of [0, w - 2]) dot(s, x, y, mix(edge, 0xffffff, 0.5));
}];

// ---------- cozinha ----------
function cabinet(s, w) {
  shadow(s, 2);
  block(s, 1, 14, w - 2, 38, WOOD, { bevel: 4 });
  for (let x = 2; x + 28 <= w; x += 30) {
    block(s, x + 1, 28, 28, 21, PLANK, { bevel: 3 });
    block(s, x + 5, 32, 20, 13, WOOD, { bevel: 5 });
    block(s, x + 11, 30, 9, 3, GOLD, { bevel: 2 });
  }
  block(s, 0, 12, w, 14, mat(0xd8d6d0, TEX.stone), { bevel: 4 });
}

const counter = [32, 56, (s) => cabinet(s, 32)];

const counterWide = [64, 56, (s) => {
  cabinet(s, 64);
  form(s, poly([[8, 4], [20, 4], [22, 18], [6, 18]]), mat(0xd0505a, TEX.metal), { bevel: 6 });
  block(s, 9, 1, 10, 4, IRON);
  form(s, ellipse(34, 16, 8, 6), mat(0xf2e3c6), { bevel: 5 });
  line(s, [[29, 13], [39, 13]], 0xc8a060);
  block(s, 45, 8, 14, 12, WOOD);
  form(s, tube([[48, 8], [46, 2]], [1.6, 1.6]), DARKWOOD, { bevel: 2 });
  form(s, tube([[54, 8], [57, 1]], [1.6, 1.6]), STEEL, { bevel: 2 });
}];

const sink = [64, 56, (s) => {
  cabinet(s, 64);
  form(s, ellipse(32, 18, 20, 6), STEEL, { bevel: 4 });
  form(s, ellipse(32, 19, 16, 4), mat(0x8fcdf0), { bevel: 3 });
  form(s, tube([[32, 16], [32, 3], [40, 3], [41, 8]], [2.2, 2.2]), STEEL, { bevel: 3 });
  for (const x of [23, 46]) form(s, ellipse(x, 12, 3, 3), STEEL, { bevel: 3 });
  dot(s, 41, 12, 0xbfe8ff);
  dot(s, 41, 15, 0xbfe8ff);
}];

const stove = [32, 56, (s) => {
  shadow(s, 2);
  block(s, 1, 14, 30, 38, WHITE, { bevel: 4 });
  block(s, 2, 14, 28, 12, mat(0x3a3644, TEX.metal), { bevel: 3 });
  for (const x of [9, 23]) {
    form(s, ellipse(x, 20, 6, 4), IRON, { bevel: 2 });
    form(s, ellipse(x, 20, 3, 2), mat(0x2a2230), { bevel: 2 });
  }
  form(s, ellipse(21, 12, 9, 5), mat(0x55505e, TEX.metal), { bevel: 4 });
  form(s, ellipse(21, 11, 5, 2), mat(0xf2c14e), { bevel: 2, lift: 0.2 });
  form(s, tube([[13, 11], [3, 7]], [2, 2]), DARKWOOD, { bevel: 2 });
  for (const x of [6, 13, 20, 26]) knob(s, x, 30);
  block(s, 5, 36, 22, 13, mat(0x2a2836), { bevel: 3 });
  block(s, 7, 34, 18, 3, STEEL, { bevel: 2 });
  form(s, ellipse(16, 43, 6, 3), mat(0xc8602a), { bevel: 3, shadow: false, lift: 0.1 });
}];

const fridge = [32, 80, (s) => {
  shadow(s, 2);
  block(s, 1, 2, 30, 74, WHITE, { bevel: 6 });
  line(s, [[2, 28], [29, 28]], 0x8a90a0, 2, true);
  block(s, 23, 10, 4, 14, STEEL, { bevel: 2 });
  block(s, 23, 34, 4, 20, STEEL, { bevel: 2 });
  block(s, 6, 36, 13, 14, mat(0xf2e3c6), { bevel: 2 });
  line(s, [[8, 41], [16, 41]], 0x8a6a5a);
  line(s, [[8, 45], [14, 45]], 0x8a6a5a);
  form(s, ellipse(12, 35, 3, 3), mat(0xd0505a), { bevel: 3 });
  form(s, ellipse(10, 14, 3, 3), mat(0x4f7cb8), { bevel: 3 });
  for (const x of [3, 24]) block(s, x, 74, 5, 4, IRON);
}];

const table = [96, 72, (s) => {
  shadow(s, 4);
  for (const x of [7, 81]) block(s, x, 46, 8, 24, DARKWOOD, { bevel: 4 });
  block(s, 0, 10, 96, 50, WOOD, { bevel: 8 });
  block(s, 2, 54, 92, 8, DARKWOOD, { bevel: 3 });
  block(s, 18, 16, 60, 36, mat(0xf2e3c6, TEX.cloth), { bevel: 4 });
  for (let x = 22; x < 76; x += 8) line(s, [[x, 17], [x, 50]], 0xd08a7a);
  for (const y of [24, 34, 44]) line(s, [[19, y], [76, y]], 0xd08a7a);
  form(s, ellipse(34, 30, 11, 8), WHITE, { bevel: 5 });
  for (const [x, y] of [[31, 29], [37, 31]]) form(s, ellipse(x, y, 5, 3.5), mat(0xd99a4e, TEX.rough), { bevel: 4 });
  form(s, poly([[56, 20], [68, 20], [69, 36], [55, 36]]), mat(0xd95d5d), { bevel: 6 });
  form(s, ellipse(62, 20, 6, 3), mat(0x5a3a2b), { bevel: 2 });
  form(s, tube([[69, 24], [73, 28], [69, 32]], [1.6, 1.6]), mat(0xd95d5d), { bevel: 2 });
  form(s, ellipse(48, 43, 6, 4), mat(0xd8444c), { bevel: 4 });
}];

const chair = (backX) => [32, 52, (s) => {
  shadow(s, 4);
  for (const x of [7, 21]) block(s, x, 34, 4, 16, DARKWOOD, { bevel: 2 });
  block(s, backX, 4, 8, 30, WOOD, { bevel: 4 });
  for (const y of [9, 18]) line(s, [[backX + 2, y], [backX + 5, y]], 0x4a2c1c, 2, true);
  block(s, 4, 26, 24, 12, WOOD);
  block(s, 6, 24, 20, 8, mat(0xc85a50, TEX.cloth), { bevel: 4 });
}];

const doormat = [32, 32, (s) => {
  block(s, 1, 4, 30, 24, mat(0x74503a, TEX.rough), { bevel: 3 });
  block(s, 5, 8, 22, 16, mat(0xa9784f, TEX.rough), { bevel: 3 });
  for (let x = 8; x < 26; x += 4) line(s, [[x, 11], [x, 20]], 0x6a4530);
}];

const doorTop = [32, 64, (s) => {
  fill(s, 0, 0, 32, 64, INK);
  block(s, 0, 2, 32, 62, DARKWOOD, { bevel: 3 });
  door(s, 4, 8, 24, 56, PLANK);
}];

const doorBottom = [32, 32, (s) => {
  fill(s, 0, 0, 32, 32, 0x17101a);
  block(s, 2, 0, 28, 18, mat(0x74503a, TEX.rough), { bevel: 3 });
  block(s, 6, 3, 20, 12, mat(0xa9784f, TEX.rough), { bevel: 3 });
  for (let x = 9; x < 24; x += 4) line(s, [[x, 5], [x, 12]], 0x6a4530);
}];

// ---------- sala ----------
function couch(s) {
  shadow(s, 3);
  const cloth = mat(0x4f7d8a, TEX.cloth);
  for (const x of [7, 83]) block(s, x, 50, 6, 8, DARKWOOD);
  block(s, 5, 3, 86, 30, cloth, { bevel: 14 });
  for (const x of [20, 40, 60, 76]) form(s, ellipse(x, 16, 1.6, 1.6), mat(0x2f505e), { bevel: 2 });
  block(s, 12, 28, 36, 22, cloth, { bevel: 10 });
  block(s, 48, 28, 36, 22, cloth, { bevel: 10 });
  block(s, 10, 48, 76, 6, mat(0x3a616e, TEX.cloth), { bevel: 3 });
  for (const x of [1, 79]) form(s, ellipse(x + 8, 34, 9, 18), cloth, { bevel: 8 });
}

const sofa = [96, 60, (s) => {
  couch(s);
  block(s, 62, 22, 18, 16, mat(0xd9a04a, TEX.cloth), { bevel: 7 });
}];

const sofaMom = [96, 60, (s) => {
  couch(s);
  form(s, ellipse(24, 26, 13, 10), mat(0xf2e3c6, TEX.cloth), { bevel: 8 });
  form(s, ellipse(27, 25, 10, 9), SKIN, { bevel: 8 });
  form(s, ellipse(24, 19, 12, 7, -0.3), mat(0x7a3b2a, TEX.leaf), { bevel: 6 });
  form(s, tube([[17, 22], [12, 34], [16, 40]], [4, 2]), mat(0x7a3b2a, TEX.leaf), { bevel: 4 });
  for (const x of [25, 31]) line(s, [[x, 27], [x + 2, 27]], INK);
  const blanket = mat(0xd98c4a, TEX.cloth);
  form(s, poly([[32, 26], [58, 22], [82, 30], [86, 46], [30, 46]]), blanket, { bevel: 12 });
  for (let x = 40; x < 82; x += 11) line(s, [[x, 26], [x - 2, 44]], 0xa8622f, 2, true);
  for (const y of [32, 39]) line(s, [[32, y], [83, y + 1]], 0xf0b878, 1, true);
  form(s, ellipse(38, 40, 5, 3), SKIN, { bevel: 3 });
}];

function tvSet(s, screen) {
  shadow(s, 2);
  block(s, 2, 30, 60, 22, WOOD, { bevel: 4 });
  for (const x of [6, 34]) {
    block(s, x, 35, 24, 13, PLANK);
    knob(s, x + 12, 41);
  }
  block(s, 11, 2, 42, 31, mat(0x454050, TEX.metal), { bevel: 4 });
  for (let y = 0; y < 22; y++) for (let x = 0; x < 34; x++) dot(s, 15 + x, 6 + y, screen(x, y));
  line(s, [[18, 10], [26, 8]], 0xaab8c8);
  for (const [a, b] of [[[20, 2], [16, 0]], [[44, 2], [48, 0]]]) line(s, [a, b], INK, 2);
  dot(s, 50, 30, 0x66e070);
}
const tv = [64, 56, (s) => tvSet(s, (x, y) => mix(0x2a3644, 0x161c28, (x + y) / 56))];
const tvStatic = [64, 56, (s) => tvSet(s, (x, y) => [0xe9ecef, 0x8d99a6, 0x454050, 0xb8c0cc][Math.floor(hash(x, y, 11) * 4)])];

const familyPhoto = [32, 40, (s) => {
  block(s, 3, 5, 26, 30, WOOD, { bevel: 4 });
  fill(s, 7, 9, 18, 22, 0xf2e3c6);
  fill(s, 7, 22, 18, 7, 0x8fcdf0);
  fill(s, 7, 29, 18, 2, 0xc8a860);
  for (const [x, h, shirt] of [[10, 10, 0xd95d5d], [16, 7, 0x4f7cb8], [22, 10, 0x3f7d5a]]) {
    form(s, ellipse(x, 28 - h, 2.6, 2.8), SKIN, { bevel: 2, shadow: false });
    block(s, x - 2.5, 30 - h, 5, h - 2, mat(shirt), { bevel: 2 });
  }
}];

const floorLamp = [32, 80, (s) => {
  shadow(s, 5);
  form(s, ellipse(16, 74, 9, 4), IRON, { bevel: 3 });
  form(s, tube([[16, 26], [16, 74]], [1.8, 1.8]), STEEL, { bevel: 2 });
  form(s, poly([[9, 6], [23, 6], [29, 28], [3, 28]]), mat(0xf2c86a, TEX.cloth), { bevel: 9, lift: 0.2 });
  for (let x = 6; x < 28; x += 5) line(s, [[x + 2, 9], [x, 26]], 0xc99a3e, 1, true);
  form(s, ellipse(16, 30, 6, 3), mat(0xfff4c0), { bevel: 2, lift: 0.3 });
}];

const sleepingBag = (color) => [64, 32, (s) => {
  ground(s, 34, 27, 31, 4);
  form(s, poly([[3, 8], [10, 4], [58, 6], [63, 16], [58, 27], [10, 28], [3, 22]]), mat(color, TEX.cloth), { bevel: 11 });
  form(s, ellipse(14, 16, 9, 10), mat(0xf2e3c6, TEX.cloth), { bevel: 7 });
  for (let x = 30; x < 58; x += 9) line(s, [[x, 7], [x - 2, 27]], shade(color, 0.6), 1, true);
  line(s, [[26, 17], [60, 17]], 0xe8e0c8, 1, true);
}];

const kidDrawings = [64, 40, (s) => {
  block(s, 3, 4, 24, 30, mat(0xfff6e0), { bevel: 2 });
  form(s, ellipse(11, 12, 4, 4), mat(0xf2c14e), { bevel: 3, shadow: false });
  block(s, 6, 25, 18, 6, mat(0x5fa05a), { bevel: 2 });
  for (const x of [10, 16, 21]) line(s, [[x, 19], [x, 25]], 0x3a2a40, 2);
  block(s, 31, 9, 30, 24, mat(0xe9ecef), { bevel: 2 });
  block(s, 34, 24, 24, 6, mat(0x4f7cb8), { bevel: 2 });
  form(s, poly([[44, 12], [50, 14], [47, 24]]), mat(0x8a4fd0), { bevel: 3 });
  dot(s, 47, 17, INK);
  for (const [x, y] of [[15, 4], [46, 9]]) form(s, ellipse(x, y, 2.4, 2.4), mat(0xd0505a), { bevel: 2 });
}];

// ---------- escola ----------
const locker = (color) => [32, 76, (s) => {
  shadow(s, 2);
  block(s, 1, 2, 30, 70, mat(color, TEX.metal), { bevel: 4 });
  block(s, 4, 5, 24, 64, mat(color, TEX.metal), { bevel: 3 });
  for (let y = 10; y < 24; y += 4) line(s, [[9, y], [22, y]], shade(color, 0.45), 2, true);
  block(s, 9, 28, 14, 7, WHITE, { bevel: 2 });
  block(s, 21, 40, 4, 10, GOLD, { bevel: 2 });
  for (const y of [8, 60]) block(s, 2, y, 4, 6, STEEL, { bevel: 2 });
  line(s, [[6, 56], [26, 56]], shade(color, 0.6), 1, true);
}];

const noticeBoard = [64, 40, (s) => {
  block(s, 1, 1, 62, 38, DARKWOOD, { bevel: 4 });
  block(s, 5, 5, 54, 30, mat(0xc99a63, TEX.rough), { bevel: 3 });
  const papers = [[9, 8, 0xfff6e0], [25, 7, 0xbfe0f0], [42, 9, 0xf6c9c4], [15, 22, 0xf7e6a0], [36, 21, 0xfff6e0]];
  for (const [x, y, c] of papers) {
    block(s, x, y, 13, 11, mat(c), { bevel: 2 });
    for (const dy of [4, 7]) line(s, [[x + 2, y + dy], [x + 10, y + dy]], 0x8d99a6);
    form(s, ellipse(x + 6, y + 1, 2, 2), mat(0xc8383e), { bevel: 2 });
  }
}];

const trophyCase = [64, 72, (s) => {
  shadow(s, 2);
  block(s, 0, 2, 64, 66, DARKWOOD, { bevel: 5 });
  glass(s, 7, 9, 50, 40, WOOD, 0x8fb8d0, 0x2c3c54, [2, 1]);
  block(s, 7, 28, 50, 4, WOOD, { bevel: 2 });
  const cup = (x, y, m) => {
    form(s, poly([[x - 7, y], [x + 7, y], [x + 4, y + 9], [x - 4, y + 9]]), m, { bevel: 5 });
    for (const d of [-8, 8]) form(s, ellipse(x + d, y + 3, 2.4, 3), m, { bevel: 2, shadow: false });
    block(s, x - 2, y + 9, 4, 4, m);
    block(s, x - 5, y + 13, 10, 4, DARKWOOD);
  };
  cup(18, 11, GOLD);
  cup(46, 11, STEEL);
  cup(32, 32, mat(0xc8864a, TEX.metal));
  block(s, 8, 53, 48, 11, PLANK);
  knob(s, 32, 58);
}];

const hallBench = [96, 40, (s) => {
  shadow(s, 3);
  for (const x of [10, 46, 82]) form(s, tube([[x, 18], [x, 36]], [3, 3]), IRON, { bevel: 3 });
  for (const y of [9, 17]) block(s, 0, y, 96, 8, WOOD);
  for (const x of [10, 46, 82]) for (const y of [13, 21]) form(s, ellipse(x, y, 2, 2), IRON, { bevel: 2 });
}];

const blackboard = [192, 48, (s) => {
  block(s, 0, 0, 192, 44, WOOD, { bevel: 5 });
  block(s, 6, 5, 180, 34, mat(0x2f5a48, TEX.rough), { bevel: 3 });
  form(s, ellipse(22, 19, 7, 7), mat(0xf7e6a0, TEX.rough), { bevel: 4, shadow: false });
  for (let i = 0; i < 8; i++) line(s, [[22 + Math.cos(i * 0.785) * 9, 19 + Math.sin(i * 0.785) * 9], [22 + Math.cos(i * 0.785) * 13, 19 + Math.sin(i * 0.785) * 13]], 0xf7e6a0);
  for (let i = 0; i < 3; i++) {
    for (let a = 0; a <= 20; a++) {
      const t = Math.PI + (a / 20) * Math.PI;
      if (a % 2 === 0) dot(s, 76 + Math.cos(t) * (32 - i * 8), 36 + Math.sin(t) * (26 - i * 7), 0xcfe6dc);
    }
  }
  for (const [y, w] of [[13, 50], [21, 58], [29, 34]]) for (let i = 0; i < w; i += 7) line(s, [[120 + i, y + (i % 3)], [124 + i, y]], 0xe9f2ee);
  block(s, 8, 40, 176, 6, DARKWOOD);
  for (const [x, c] of [[132, 0xffffff], [144, 0xf7e6a0], [156, 0xf6c9c4]]) block(s, x, 38, 9, 3, mat(c), { bevel: 2 });
}];

const clock = [32, 36, (s) => {
  form(s, ellipse(16, 17, 14, 14), DARKWOOD, { bevel: 5 });
  form(s, ellipse(16, 17, 11, 11), WHITE, { bevel: 4 });
  for (let i = 0; i < 12; i++) dot(s, 16 + Math.cos(i * 0.524) * 8, 17 + Math.sin(i * 0.524) * 8, INK);
  line(s, [[16, 17], [16, 9]], INK);
  line(s, [[16, 17], [22, 20]], INK, 2);
  dot(s, 16, 17, 0xc8383e);
}];

const teacherDesk = [64, 56, (s) => {
  shadow(s, 2);
  block(s, 1, 22, 62, 32, WOOD, { bevel: 4 });
  block(s, 6, 30, 30, 20, PLANK);
  block(s, 40, 30, 18, 20, PLANK);
  knob(s, 49, 40);
  block(s, 0, 16, 64, 12, DARKWOOD, { bevel: 4 });
  block(s, 8, 10, 18, 7, mat(0x4f7cb8), { bevel: 2 });
  block(s, 10, 4, 16, 6, mat(0xb9564c), { bevel: 2 });
  form(s, ellipse(48, 12, 6, 6), mat(0xc8383e), { bevel: 6 });
  line(s, [[48, 6], [50, 2]], 0x3f7d5a, 2);
}];

const schoolDesk = [32, 44, (s) => {
  ground(s, 17, 39, 15, 4);
  for (const x of [5, 25]) form(s, tube([[x, 20], [x, 40]], [2, 2]), STEEL, { bevel: 2 });
  block(s, 0, 12, 32, 17, WOOD, { bevel: 4 });
  block(s, 0, 27, 32, 4, DARKWOOD, { bevel: 2 });
  block(s, 5, 15, 15, 11, mat(0xfff6e0), { bevel: 2 });
  for (const y of [18, 21]) line(s, [[8, y], [17, y]], 0x8d99a6);
  line(s, [[24, 16], [26, 25]], 0xf2c14e, 2);
}];

const schoolChair = [32, 28, (s) => {
  for (const x of [8, 23]) form(s, tube([[x, 16], [x, 26]], [2, 2]), STEEL, { bevel: 2 });
  block(s, 4, 4, 24, 16, mat(0x4f7cb8, TEX.metal), { bevel: 7 });
  for (const x of [10, 22]) dot(s, x, 9, 0xd8e0f0);
}];

const sideWindow = [32, 64, (s) => {
  fill(s, 0, 0, 32, 64, 0x3b2a35);
  glass(s, 8, 6, 12, 50, WHITE, 0xbfe6fa, 0x5a94c8, [1, 2]);
  block(s, 0, 0, 6, 64, WHITE, { bevel: 2 });
  block(s, 22, 2, 8, 60, mat(0xc8c8cc), { bevel: 3 });
}];

// ---------- torre do relógio ----------
function cog(s, cx, cy, r, teeth) {
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    form(s, ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.17, r * 0.13, a), BRASS, { bevel: 3, seed: i });
  }
  form(s, ellipse(cx, cy, r, r), BRASS, { bevel: r * 0.3 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    form(s, ellipse(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.2, r * 0.2), mat(0x3a2a20), { bevel: 3 });
  }
  form(s, ellipse(cx, cy, r * 0.24, r * 0.24), IRON, { bevel: 5 });
}

const gear = [64, 64, (s) => {
  shadow(s, 6);
  cog(s, 30, 30, 26, 14);
  cog(s, 50, 50, 12, 9);
}];

const pendulum = (stuck) => [64, 128, (s) => {
  shadow(s, 8);
  form(s, tube([[32, 0], [32, 84]], [3, 3]), STEEL, { bevel: 3 });
  form(s, ellipse(32, 94, 24, 24), BRASS, { bevel: 10 });
  form(s, ellipse(32, 94, 17, 17), mat(0xe0bc60, TEX.metal), { bevel: 8 });
  cog(s, 32, 94, 8, 7);
  if (!stuck) return;
  const crust = mat(0x8a4fd0, TEX.leaf);
  for (const [x, y, rx, ry] of [[14, 84, 10, 7], [46, 80, 9, 9], [24, 110, 8, 10], [48, 104, 10, 8], [32, 24, 6, 12]]) {
    form(s, ellipse(x, y, rx, ry), crust, { bevel: 6, seed: x });
    form(s, poly([[x - 3, y - ry + 2], [x + 1, y - ry - 8], [x + 4, y - ry + 2]]), crust, { bevel: 3, lift: 0.2 });
  }
}];

const towerBell = [64, 64, (s) => {
  shadow(s, 8);
  block(s, 8, 1, 48, 9, DARKWOOD);
  block(s, 29, 8, 6, 9, IRON);
  const bronze = mat(0x9a7040, TEX.metal);
  form(s, poly([[22, 16], [42, 16], [46, 32], [50, 46], [58, 54], [6, 54], [14, 46], [18, 32]]), bronze, { bevel: 14 });
  block(s, 5, 51, 54, 6, BRASS);
  for (const y of [24, 44]) line(s, [[18, y], [46, y]], 0x5a3a20, 1, true);
  form(s, ellipse(32, 58, 6, 5), IRON, { bevel: 4 });
}];

const bellScorch = [64, 64, (s) => {
  const soot = mat(0x332c3c, TEX.rough);
  form(s, poly([[24, 10], [40, 10], [46, 26], [50, 36], [60, 44], [4, 44], [14, 36], [18, 26]]), soot, { bevel: 2, shadow: false, outline: false });
  form(s, ellipse(32, 50, 7, 5), soot, { bevel: 2, outline: false });
  form(s, ellipse(32, 7, 6, 4), soot, { bevel: 2, outline: false });
  for (let i = 0; i < 90; i++) dot(s, 4 + hash(i, 1) * 56, 6 + hash(i, 4) * 50, 0x221c2a, true);
  for (let i = 0; i < 24; i++) dot(s, 2 + hash(i, 8) * 60, 40 + hash(i, 3) * 20, 0x3a3346);
}];

const crystal = [32, 32, (s) => {
  ground(s, 17, 27, 11, 4);
  const ice = mat(0x5ac8e0, TEX.metal);
  form(s, poly([[16, 2], [23, 12], [21, 24], [16, 28], [11, 24], [9, 12]]), ice, { bevel: 6, lift: 0.15 });
  form(s, poly([[7, 16], [11, 20], [10, 28], [5, 24]]), ice, { bevel: 3 });
  form(s, poly([[25, 14], [28, 22], [23, 28], [21, 22]]), ice, { bevel: 3 });
  line(s, [[14, 7], [13, 20]], 0xf0ffff, 2, true);
}];

// ---------- mercado e posto por dentro ----------
const shelfFood = (full) => [64, 64, (s) => {
  shadow(s, 2);
  block(s, 1, 3, 62, 56, DARKWOOD, { bevel: 4 });
  for (let row = 0; row < 3; row++) {
    const y = 7 + row * 17;
    fill(s, 4, y, 56, 15, 0x3a2218);
    // saqueada: só a sombra do fundo, poeira e uma lata tombada
    if (!full) {
      line(s, [[8 + row * 13, y + 13], [20 + row * 13, y + 13]], 0x6a5040, 1);
      if (row === 1) block(s, 40, y + 10, 9, 5, mat(0x7a8090, TEX.metal), { bevel: 2 });
    }
    for (let i = 0; full && i < 7; i++) {
      const h = 9 + ((i + row) % 3) * 2;
      const c = BOOKS[(i + row * 2) % BOOKS.length];
      if ((i + row) % 3 === 0) {
        block(s, 6 + i * 8, y + 15 - h, 6, h, mat(c, TEX.metal), { bevel: 3 });
        form(s, ellipse(9 + i * 8, y + 15 - h, 3, 1.6), STEEL, { bevel: 2 });
      } else block(s, 5 + i * 8, y + 15 - h, 7, h, mat(c), { bevel: 2 });
      line(s, [[7 + i * 8, y + 19 - h], [10 + i * 8, y + 19 - h]], 0xfff6e0, 1, true);
    }
    block(s, 2, y + 15, 60, 3, WOOD, { bevel: 2 });
  }
}];

const medCabinet = (full) => [32, 64, (s) => {
  shadow(s, 2);
  block(s, 2, 3, 28, 56, WHITE, { bevel: 5 });
  glass(s, 7, 9, 18, 22, STEEL, 0xbfe0f0, 0x46607e, [1, 2]);
  if (!full) for (const y of [20, 30]) line(s, [[8, y], [24, y]], 0x8a94a4, 1);
  if (full) for (const [x, y, c] of [[9, 13, 0xc8383e], [15, 14, 0xf2c14e], [20, 12, 0x4f7cb8], [10, 24, 0xe9ecef], [18, 23, 0xd98c4a]]) block(s, x, y, 4, 7, mat(c), { bevel: 2 });
  form(s, poly([[13, 36], [19, 36], [19, 41], [24, 41], [24, 47], [19, 47], [19, 52], [13, 52], [13, 47], [8, 47], [8, 41], [13, 41]]), mat(0xc8383e), { bevel: 3 });
}];

const crate = [32, 32, (s) => {
  shadow(s, 2);
  block(s, 2, 5, 28, 24, WOOD, { bevel: 4 });
  for (const x of [11, 20]) line(s, [[x, 7], [x, 27]], 0x5a3822, 2, true);
  for (const y of [6, 24]) block(s, 2, y, 28, 4, DARKWOOD, { bevel: 2 });
  line(s, [[5, 10], [27, 23]], 0x74452c, 3, true);
  for (const [x, y] of [[5, 8], [26, 8], [5, 26], [26, 26]]) dot(s, x, y, 0xc8c8d0);
}];

const cart = (full) => [64, 52, (s) => {
  ground(s, 34, 47, 28, 4);
  form(s, tube([[4, 12], [54, 12], [50, 32], [12, 32], [4, 12]], [1.6, 1.6]), STEEL, { bevel: 2 });
  for (let x = 12; x < 50; x += 7) line(s, [[x, 13], [x + 1, 31]], 0x8a94a4, 1);
  line(s, [[7, 21], [52, 21]], 0x8a94a4);
  form(s, tube([[54, 12], [59, 4], [63, 4]], [2, 2]), STEEL, { bevel: 2 });
  if (full) {
    form(s, ellipse(24, 20, 10, 9), mat(0xd98c4a, TEX.cloth), { bevel: 8 });
    line(s, [[18, 14], [30, 13]], 0x8a5a2a, 2);
  }
  form(s, tube([[14, 32], [12, 42]], [1.6, 1.6]), STEEL, { bevel: 2 });
  form(s, tube([[48, 32], [50, 42]], [1.6, 1.6]), STEEL, { bevel: 2 });
  for (const x of [12, 50]) form(s, ellipse(x, 44, 5, 5), IRON, { bevel: 4 });
}];

// ---------- regiões dos sinos ----------
const hospitalBed = [32, 64, (s) => {
  shadow(s, 3);
  block(s, 2, 2, 28, 58, STEEL, { bevel: 3 });
  block(s, 4, 8, 24, 48, WHITE, { bevel: 6 });
  block(s, 7, 10, 18, 10, mat(0xc8d4dc, TEX.cloth), { bevel: 5 });
  form(s, ellipse(16, 17, 6, 6), mat(0xc8a488), { bevel: 5 });
  form(s, ellipse(16, 12, 7, 4), mat(0x4a3a40, TEX.leaf), { bevel: 3 });
  block(s, 4, 26, 24, 30, mat(0x5a8a90, TEX.cloth), { bevel: 7 });
  line(s, [[16, 20], [27, 2]], 0x7a3a9a, 1);
}];

const trainCar = [192, 64, (s) => {
  ground(s, 96, 58, 92, 6);
  block(s, 2, 6, 188, 46, mat(0x6a7486, TEX.metal), { bevel: 7 });
  block(s, 2, 36, 188, 7, mat(0x8a3a34, TEX.metal), { bevel: 2 });
  for (let x = 12; x < 170; x += 32) glass(s, x, 13, 22, 19, IRON, 0x5a7890, 0x141c30, [1, 1]);
  for (const x of [72, 136]) line(s, [[x, 9], [x, 50]], 0x232833, 2);
  for (const x of [26, 52, 140, 166]) form(s, ellipse(x, 54, 9, 8), IRON, { bevel: 5 });
}];

export const INDOOR_ART = {
  'hospital-bed': hospitalBed,
  'train-car': trainCar,
  'floor-wood': [64, 64, boards],
  'floor-tile': [64, 64, checker(0xece7d9, 0xd2ccbc, 16)],
  'floor-hall': [64, 64, checker(0xd3d9c8, 0xb4c0ae, 32)],
  'wallpaper-blue': wall(0x8ea4c0, 'stripes', 0xd4e0f0),
  'wallpaper-yellow': wall(0xe0bd72, 'stripes', 0xfbeab4),
  'wallpaper-green': wall(0xb8caa8, 'plain', 0x6f9079),
  'door-top': doorTop,
  'door-bottom': doorBottom,
  bed,
  sleeper,
  'bed-nina': bedNina,
  wardrobe,
  mirror,
  desk,
  shelf,
  plant,
  window: windowArt,
  poster,
  'rug-blue': rug(128, 64, 0x5873a6, 0x394e7a, 0xc4d3e6),
  doormat,
  counter,
  'counter-wide': counterWide,
  sink,
  stove,
  fridge,
  table,
  'chair-left': chair(5),
  'chair-right': chair(19),
  sofa,
  'sofa-mom': sofaMom,
  tv,
  'tv-static': tvStatic,
  'family-photo': familyPhoto,
  'floor-lamp': floorLamp,
  'sleeping-bag-a': sleepingBag(0xd98c4a),
  'sleeping-bag-b': sleepingBag(0x2f8f86),
  'sleeping-bag-c': sleepingBag(0x4f7cb8),
  'kid-drawings': kidDrawings,
  locker: locker(0x4f7cb8),
  'locker-red': locker(0xb9564c),
  'notice-board': noticeBoard,
  'trophy-case': trophyCase,
  'hall-bench': hallBench,
  blackboard,
  clock,
  'teacher-desk': teacherDesk,
  'school-desk': schoolDesk,
  'school-chair': schoolChair,
  'side-window': sideWindow,
  gear,
  pendulum: pendulum(true),
  'pendulum-free': pendulum(false),
  'tower-bell': towerBell,
  'bell-scorch': bellScorch,
  'crystal-cyan': crystal,
  'shelf-food': shelfFood(true),

  'shelf-food-empty': shelfFood(false),
  'med-cabinet': medCabinet(true),

  'med-cabinet-empty': medCabinet(false),
  crate,
  'cart': cart(true),

  'cart-empty': cart(false),
};

// Quem desmaiou: o corpo deitado de lado, a cabeça à esquerda (64x32). As cores vêm da roupa de cada um.
const hex = (color) => parseInt(color.slice(1), 16);
export const fallenArt = (look) => (s) => {
  const [shirt, pants, shoes, hair] = [look.shirt, look.pants, look.shoes, look.hair].map((c, i) => mat(hex(c), i === 3 ? TEX.leaf : TEX.cloth));
  ground(s, 33, 26, 31, 5);
  form(s, tube([[40, 16], [52, 14], [59, 17]], [5, 3.4]), pants, { bevel: 4 });
  form(s, tube([[40, 21], [50, 23], [57, 25]], [5, 3.4]), pants, { bevel: 4 });
  for (const [x, y] of [[61, 17], [59, 26]]) form(s, ellipse(x - 1, y, 3.6, 4), shoes, { bevel: 3 });
  form(s, poly([[20, 9], [38, 11], [44, 16], [43, 25], [22, 27], [18, 20]]), shirt, { bevel: 8 });
  line(s, [[40, 12], [42, 24]], hex(look.trim), 2, true);
  if (look.long) form(s, ellipse(13, 23, 11, 7, 0.3), hair, { bevel: 5 });
  form(s, ellipse(13, 17, 10, 10), SKIN, { bevel: 9 });
  form(s, ellipse(9, 12, 10, 7, -0.6), hair, { bevel: 6 });
  form(s, ellipse(6, 18, 5, 9), hair, { bevel: 4 });
  for (const [x, y] of [[13, 18], [19, 18]]) line(s, [[x, y], [x + 2, y + 1]], INK);
  line(s, [[16, 23], [19, 23]], 0xa86a5a);
  form(s, tube([[26, 17], [30, 25], [21, 28]], [4, 2.6]), shirt, { bevel: 3 });
  form(s, ellipse(19, 28, 3.4, 2.6), SKIN, { bevel: 3 });
};
