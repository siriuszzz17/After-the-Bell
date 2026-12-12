// O núcleo em cada classe, 128x128 (dados puros). A forma é a mesma; o que muda é o que há dentro.
import { dot, ellipse, form, hash, line, mat, poly, TEX, tube } from './artKit.js';

const GEM = [[64, 8], [98, 34], [108, 74], [86, 112], [64, 122], [42, 112], [20, 74], [30, 34]];
const shell = (s, body, facet) => {
  form(s, poly(GEM), mat(body, TEX.metal), { bevel: 30 });
  form(s, poly([[64, 26], [86, 44], [92, 72], [64, 104], [36, 72], [42, 44]]), mat(facet, TEX.metal), { bevel: 20, shadow: false, lift: 0.06 });
  for (const [a, b] of [[0, 0], [1, 1], [3, 3], [5, 3], [7, 5]]) line(s, [GEM[a], [[64, 26], [86, 44], [92, 72], [64, 104], [36, 72], [42, 44]][b]], facet, 1, true);
};
const bolt = (s, points, outer, inner) => {
  line(s, points, outer, 4, true);
  line(s, points, inner, 2, true);
};
const crack = (s, points) => bolt(s, points, 0x08040c, 0x7a3fc4);
const heart = (s, color, r) => form(s, ellipse(64, 66, r, r * 1.15), mat(color), { bevel: r, lift: 0.2, shadow: false });
// garras de ferro que seguram o núcleo no peito
const claws = (s) => {
  for (const side of [-1, 1]) {
    for (const y of [40, 92]) form(s, tube([[64 + side * 60, y - 10], [64 + side * 48, y], [64 + side * 34, y + 4]], [6, 1]), mat(0x6e6878, TEX.metal), { bevel: 4 });
  }
};
const icon = (paint) => [128, 128, (s) => {
  claws(s);
  paint(s);
}];

export const CORE_ART = {
  quebrado: icon((s) => {
    shell(s, 0x2a2436, 0x3a3248);
    crack(s, [[64, 8], [56, 40], [72, 58], [54, 80], [66, 96], [60, 122]]);
    crack(s, [[56, 40], [34, 48], [24, 70]]);
    crack(s, [[72, 58], [94, 62], [104, 78]]);
    crack(s, [[54, 80], [40, 96], [42, 112]]);
    heart(s, 0x4a2a70, 9);
  }),
  corrompido: icon((s) => {
    shell(s, 0x191322, 0x2a1e3c);
    heart(s, 0x6a2a9a, 14);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.6;
      form(s, tube([[64, 66], [64 + Math.cos(a) * 24, 66 + Math.sin(a) * 20], [64 + Math.cos(a + 0.5) * 34, 66 + Math.sin(a + 0.5) * 34]], [4, 0.6]), mat(0x4a1a72), { bevel: 3, shadow: false, outline: false });
    }
  }),
  neutro: icon((s) => {
    shell(s, 0x72727c, 0x9a9aa6);
    heart(s, 0xc8c8d4, 15);
  }),
  energizado: icon((s) => {
    shell(s, 0x1c8aa8, 0x3cc4dc);
    heart(s, 0xbff6ff, 14);
    bolt(s, [[42, 34], [62, 52], [52, 60], [76, 82], [70, 104]], 0x08040c, 0x14101c);
    bolt(s, [[96, 48], [78, 62], [88, 70], [68, 84]], 0x08040c, 0x14101c);
    bolt(s, [[30, 80], [46, 74], [42, 90], [58, 100]], 0x08040c, 0x14101c);
  }),
  puro: icon((s) => {
    shell(s, 0xc8ccdc, 0xf0f2fa);
    heart(s, 0xfffdf0, 18);
    for (let i = 0; i < 40; i++) dot(s, 34 + hash(i, 2) * 60, 30 + hash(i, 7) * 76, 0xffffff, true);
  }),
  supremo: icon((s) => {
    shell(s, 0x3a1466, 0x58249a);
    heart(s, 0x8a4ad8, 18);
    bolt(s, [[46, 30], [66, 54], [54, 62], [80, 90]], 0xf4f0ff, 0xffffff);
    bolt(s, [[90, 40], [70, 68], [78, 76], [58, 106]], 0x08040c, 0x14101c);
    bolt(s, [[28, 68], [50, 72], [44, 84], [62, 96]], 0xf4f0ff, 0xffffff);
    for (const [x, y] of [[16, 16], [112, 18], [112, 110], [14, 108]]) form(s, poly([[x, y - 9], [x + 5, y], [x, y + 9], [x - 5, y]]), mat(0x8a4ad8, TEX.metal), { bevel: 4 });
  }),
};
