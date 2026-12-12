// Um símbolo por afinidade, 96x96, esculpido (dados puros). Cada chave é [largura, altura, pintura].
import { ellipse, form, line, mat, poly, TEX, tube } from './artKit.js';

const gem = (c) => mat(c, TEX.metal);
const icon = (paint) => [96, 96, paint];
const spiral = (turns, r0, r1, from = 0) => Array.from({ length: 28 }, (_, i) => {
  const t = i / 27;
  const a = from + t * turns * Math.PI * 2;
  const r = r0 + (r1 - r0) * t;
  return [48 + Math.cos(a) * r, 48 + Math.sin(a) * r];
});
const star = (s, x, y, r, m) => form(s, poly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]]), m, { bevel: 3 });

export const AFFINITY_ART = {
  // Sombras: um olho fechado em meia-lua, com tentáculos que puxam para dentro.
  sombras: icon((s) => {
    const dark = gem(0x6a34b0);
    for (let i = 0; i < 3; i++) form(s, tube(spiral(0.55, 45, 16, i * 2.1), [1, 6]), dark, { bevel: 4, seed: i });
    form(s, ellipse(48, 48, 19, 19), mat(0x2a1450, TEX.rough), { bevel: 12 });
    form(s, poly([[30, 48], [48, 38], [66, 48], [48, 58]]), gem(0xd9b3ff), { bevel: 7, lift: 0.15 });
    form(s, ellipse(48, 48, 3.5, 9), mat(0x120a1e), { bevel: 3 });
  }),
  // Luz: sol de oito pontas.
  luz: icon((s) => {
    const gold = gem(0xf0c860);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const len = i % 2 ? 30 : 45;
      form(s, poly([[48 + Math.cos(a - 0.22) * 18, 48 + Math.sin(a - 0.22) * 18], [48 + Math.cos(a) * len, 48 + Math.sin(a) * len], [48 + Math.cos(a + 0.22) * 18, 48 + Math.sin(a + 0.22) * 18]]), gold, { bevel: 5, seed: i });
    }
    form(s, ellipse(48, 48, 20, 20), gold, { bevel: 9 });
    form(s, ellipse(48, 48, 12, 12), gem(0xfff6d0), { bevel: 10, lift: 0.25 });
  }),
  // Chamas: três línguas de fogo, uma dentro da outra.
  chamas: icon((s) => {
    form(s, poly([[48, 4], [62, 24], [60, 38], [74, 28], [80, 52], [72, 76], [48, 90], [24, 76], [17, 56], [24, 34], [33, 48], [34, 26]]), gem(0xc83c2c), { bevel: 14 });
    form(s, poly([[50, 28], [62, 48], [60, 56], [68, 52], [64, 74], [48, 85], [32, 74], [30, 56], [40, 62], [42, 44]]), gem(0xf08a30), { bevel: 10, lift: 0.1 });
    form(s, poly([[48, 50], [57, 68], [48, 80], [39, 68]]), gem(0xfbe070), { bevel: 8, lift: 0.25 });
  }),
  // Gelo: floco de seis braços com farpas.
  gelo: icon((s) => {
    const ice = gem(0x7fd0ea);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const at = (r, off = 0) => [48 + Math.cos(a + off) * r, 48 + Math.sin(a + off) * r];
      form(s, tube([at(6), at(43)], [4.5, 1.5]), ice, { bevel: 4, seed: i });
      for (const side of [-1, 1]) {
        form(s, tube([at(22), at(33, side * 0.34)], [2.6, 0.8]), ice, { bevel: 2 });
        form(s, tube([at(33), at(40, side * 0.2)], [2, 0.6]), ice, { bevel: 2 });
      }
    }
    form(s, poly([[48, 34], [60, 41], [60, 55], [48, 62], [36, 55], [36, 41]]), gem(0xd8f6ff), { bevel: 9, lift: 0.2 });
  }),
  // Relâmpago: o raio que racha, com duas faíscas.
  relampago: icon((s) => {
    form(s, poly([[56, 3], [22, 52], [42, 52], [32, 93], [76, 37], [53, 37], [68, 3]]), gem(0xf2d848), { bevel: 9 });
    line(s, [[60, 9], [36, 46], [50, 46], [40, 74]], 0xfffbe0, 2, true);
    star(s, 18, 22, 10, gem(0xfff0a0));
    star(s, 78, 70, 8, gem(0xfff0a0));
  }),
  // Vento: três redemoinhos em leque.
  vento: icon((s) => {
    const air = gem(0x8fd8b8);
    for (let i = 0; i < 3; i++) form(s, tube(spiral(0.78, 6, 43, i * 2.094), [6.5, 1]), air, { bevel: 5, seed: i });
    form(s, ellipse(48, 48, 8, 8), gem(0xe4fff2), { bevel: 7, lift: 0.2 });
  }),
};
