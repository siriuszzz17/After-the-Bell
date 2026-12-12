// Obstáculos de afinidade em resolução cheia: [largura, altura, pintura].
import { crystals, ellipse, form, MATERIALS, poly, tube, vine } from './sculpt.js';
import { dot, hash, mat, TEX } from './artKit.js';

const TAU = Math.PI * 2;
const shadow = (s) => form(s, ellipse(32, 56, 29, 7), mat(0x141020, TEX.stone), { bevel: 2, outline: false });

function bramble(s) {
  shadow(s);
  form(s, ellipse(32, 46, 13, 11), mat(0x6a5238, TEX.stone), { bevel: 8 });
  for (let i = 0; i < 16; i++) {
    const [x, y] = [6 + hash(i, 1) * 52, 20 + hash(i, 2) * 34];
    form(s, tube([[32 + (x - 32) * 0.3, 56], [x, y], [x + (hash(i, 3) - 0.5) * 22, y - 12]], [2.6, 0.6]), mat(i % 3 ? 0x6e4f36 : 0x8a6a44, TEX.stone), { bevel: 2, seed: i });
    form(s, poly([[x - 2, y], [x + 5, y - 3], [x, y + 2]]), mat(0xc2a070, TEX.stone), { bevel: 1 });
  }
}

function dark(s) {
  shadow(s);
  for (const [x, y, r, color] of [[32, 36, 28, 0x17101f], [22, 30, 17, 0x100a18], [44, 40, 16, 0x0b0712], [32, 40, 15, 0x06040a]]) {
    form(s, ellipse(x, y, r, r * 0.82), mat(color, TEX.stone), { bevel: r, outline: false });
  }
  for (let i = 0; i < 8; i++) dot(s, 14 + hash(i, 4) * 36, 20 + hash(i, 5) * 30, 0x3c2a58);
  dot(s, 34, 42, 0xfff1b8);
  dot(s, 35, 42, 0xfff1b8);
  dot(s, 34, 41, 0xd9c070);
}

function growth(s) {
  shadow(s);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    vine(s, [[32, 46], [32 + Math.cos(a) * 15, 46 + Math.sin(a) * 7], [32 + Math.cos(a) * 29, 52 + Math.sin(a) * 9]], MATERIALS.corrupt, { seed: i });
  }
  form(s, ellipse(32, 40, 17, 15), MATERIALS.corrupt, { bevel: 14 });
  form(s, ellipse(32, 38, 7, 6), mat(0xb48cff, TEX.stone), { bevel: 5, glow: true });
  crystals(s, 22, 34, -Math.PI / 2 - 0.5, 3, 16, MATERIALS.corrupt, 4);
  crystals(s, 44, 34, -Math.PI / 2 + 0.5, 3, 14, MATERIALS.corrupt, 9);
}

function locker(s) {
  shadow(s);
  form(s, poly([[14, 8], [50, 8], [50, 56], [14, 56]]), mat(0x5a6878, TEX.stone), { bevel: 4 });
  form(s, poly([[18, 13], [31, 13], [31, 52], [18, 52]]), mat(0x6c7c8e, TEX.stone), { bevel: 3 });
  form(s, poly([[33, 13], [46, 13], [46, 52], [33, 52]]), mat(0x6c7c8e, TEX.stone), { bevel: 3 });
  for (const y of [18, 22, 26]) for (let x = 21; x < 29; x++) dot(s, x, y, 0x2a3440);
  form(s, ellipse(37, 33, 3.5, 3.5), mat(0xe0c040, TEX.stone), { bevel: 3 });
  form(s, poly([[42, 16], [37, 24], [40, 24], [38, 30], [45, 21], [42, 21], [44, 16]]), mat(0xf5e663, TEX.stone), { bevel: 1 });
}

function leaves(s) {
  shadow(s);
  form(s, ellipse(32, 48, 27, 12), mat(0x57505c, TEX.stone), { bevel: 10 });
  form(s, ellipse(30, 40, 17, 10), mat(0x69606c, TEX.stone), { bevel: 8 });
  const colors = [0x8a6a3a, 0x6f7a46, 0x9a5a34, 0x7c7480];
  for (let i = 0; i < 46; i++) {
    const [x, y, a] = [8 + hash(i, 6) * 48, 34 + hash(i, 7) * 22, hash(i, 8) * TAU];
    const [dx, dy] = [Math.cos(a) * 4, Math.sin(a) * 2];
    form(s, poly([[x - dx, y - dy], [x + dy, y - dx * 0.5], [x + dx, y + dy], [x - dy, y + dx * 0.5]]), mat(colors[i % 4], TEX.stone), { bevel: 1, seed: i });
  }
}

function stash(s) {
  form(s, ellipse(16, 29, 14, 3), mat(0x141020, TEX.stone), { bevel: 2, outline: false });
  form(s, poly([[4, 14], [28, 14], [28, 29], [4, 29]]), mat(0x8a5c36, TEX.stone), { bevel: 3 });
  form(s, poly([[4, 14], [7, 7], [25, 7], [28, 14]]), mat(0xa87444, TEX.stone), { bevel: 3 });
  for (const x of [9, 23]) form(s, poly([[x - 2, 7], [x + 2, 7], [x + 2, 29], [x - 2, 29]]), mat(0x4a4452, TEX.stone), { bevel: 2 });
  form(s, ellipse(16, 17, 3, 3.5), mat(0xe0c060, TEX.stone), { bevel: 2 });
}

export const SPELL_ART = {
  'spell-bramble': [64, 64, bramble],
  'spell-dark': [64, 64, dark],
  'spell-growth': [64, 64, growth],
  'spell-locker': [64, 64, locker],
  'spell-leaves': [64, 64, leaves],
  'spell-stash': [32, 32, stash],
};
